#Requires -Version 5.1
<#
.SYNOPSIS
    Stop an on-demand AWS EC2 GPU / Remote Node cleanly to halt hourly compute billing.
.EXAMPLE
    .\stop-aws-gpu.ps1 -InstanceId i-0123456789abcdef0 -Region us-east-1
#>
param(
    [Parameter(Mandatory=$true)][string]$InstanceId,
    [string]$Region = "us-east-1"
)
$ErrorActionPreference = "Stop"

if (-not (Get-Command aws -ErrorAction SilentlyContinue)) {
    Write-Error "AWS CLI ('aws') not found on PATH."
    exit 1
}

Write-Host "[AWS BURST] Stopping EC2 instance $InstanceId in $Region..." -ForegroundColor DarkYellow
aws ec2 stop-instances --instance-ids $InstanceId --region $Region | Out-Null
aws ec2 wait instance-stopped --instance-ids $InstanceId --region $Region
Write-Host "[AWS BURST] Instance $InstanceId is STOPPED (hourly GPU billing halted)." -ForegroundColor Green
