#Requires -Version 5.1
<#
.SYNOPSIS
    Start an on-demand AWS EC2 GPU / Remote Node (g6.xlarge, g6e.2xlarge, or remote 7331/7332 node) and wait until running.
.EXAMPLE
    .\start-aws-gpu.ps1 -InstanceId i-0123456789abcdef0 -Region us-east-1
#>
param(
    [Parameter(Mandatory=$true)][string]$InstanceId,
    [string]$Region = "us-east-1"
)
$ErrorActionPreference = "Stop"

if (-not (Get-Command aws -ErrorAction SilentlyContinue)) {
    Write-Error "AWS CLI ('aws') not found on PATH. Install AWS CLI v2 and run 'aws configure' first."
    exit 1
}

Write-Host "[AWS BURST] Starting EC2 instance $InstanceId in $Region..." -ForegroundColor DarkYellow
aws ec2 start-instances --instance-ids $InstanceId --region $Region | Out-Null
Write-Host "[AWS BURST] Waiting for instance-running state..." -ForegroundColor DarkYellow
aws ec2 wait instance-running --instance-ids $InstanceId --region $Region

$info = aws ec2 describe-instances --instance-ids $InstanceId --region $Region `
    --query "Reservations[0].Instances[0].{State:State.Name,Type:InstanceType,PublicIP:PublicIpAddress,PrivateIP:PrivateIpAddress}" `
    --output json | ConvertFrom-Json

Write-Host "[AWS BURST] ONLINE:" -ForegroundColor Green
$info | Format-List
Write-Host "REMINDER: Run stop-aws-gpu.ps1 -InstanceId $InstanceId -Region $Region as soon as your burst job finishes to stop hourly GPU billing." -ForegroundColor Yellow
