# PowerShell script to test the Concurrent Ticket Booking System API

Write-Host "🚀 Testing Concurrent Ticket Booking System API" -ForegroundColor Green
Write-Host ("=" * 50) -ForegroundColor Yellow

# Test 1: Health Check
Write-Host "`n1️⃣ Testing Health Endpoint..." -ForegroundColor Cyan
try {
    $health = Invoke-RestMethod -Uri "http://localhost:3000/health" -Method Get
    Write-Host "✅ Server Status: $($health.status)" -ForegroundColor Green
} catch {
    Write-Host "❌ Server not responding. Please ensure server is running." -ForegroundColor Red
    Write-Host "   Start server with: npm start" -ForegroundColor Yellow
    exit 1
}

# Test 2: Get All Seats
Write-Host "`n2️⃣ Getting All Seats..." -ForegroundColor Cyan
try {
    $seatsResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/seats" -Method Get
    $stats = $seatsResponse.data.statistics
    Write-Host "✅ Total Seats: $($stats.total)" -ForegroundColor Green
    Write-Host "   Available: $($stats.available)" -ForegroundColor White
    Write-Host "   Locked: $($stats.locked)" -ForegroundColor Yellow  
    Write-Host "   Booked: $($stats.booked)" -ForegroundColor Red
} catch {
    Write-Host "❌ Failed to get seats: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 3: Lock Seat A1
Write-Host "`n3️⃣ Locking Seat A1 (User1)..." -ForegroundColor Cyan
try {
    $lockBody = @{ userId = "user1" } | ConvertTo-Json
    $lockResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/seats/A1/lock" -Method Post -Body $lockBody -ContentType "application/json"
    $status = if($lockResponse.success) { "✅" } else { "❌" }
    Write-Host "$status $($lockResponse.message)" -ForegroundColor $(if($lockResponse.success) { "Green" } else { "Red" })
} catch {
    Write-Host "❌ Failed to lock seat: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 4: Try to lock same seat with different user (should fail)
Write-Host "`n4️⃣ Attempting to Lock A1 with Different User (should fail)..." -ForegroundColor Cyan  
try {
    $lockBody2 = @{ userId = "user2" } | ConvertTo-Json
    $lockResponse2 = Invoke-RestMethod -Uri "http://localhost:3000/api/seats/A1/lock" -Method Post -Body $lockBody2 -ContentType "application/json"
    $status = if(-not $lockResponse2.success) { "✅" } else { "❌ ISSUE" }
    Write-Host "$status $($lockResponse2.message)" -ForegroundColor $(if(-not $lockResponse2.success) { "Green" } else { "Red" })
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 5: Confirm booking
Write-Host "`n5️⃣ Confirming Booking for A1..." -ForegroundColor Cyan
try {
    $confirmBody = @{ userId = "user1" } | ConvertTo-Json  
    $confirmResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/seats/A1/confirm" -Method Post -Body $confirmBody -ContentType "application/json"
    $status = if($confirmResponse.success) { "✅" } else { "❌" }
    Write-Host "$status $($confirmResponse.message)" -ForegroundColor $(if($confirmResponse.success) { "Green" } else { "Red" })
} catch {
    Write-Host "❌ Failed to confirm booking: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 6: Try to lock booked seat (should fail)
Write-Host "`n6️⃣ Attempting to Lock Booked Seat A1 (should fail)..." -ForegroundColor Cyan
try {
    $lockBody3 = @{ userId = "user3" } | ConvertTo-Json
    $lockResponse3 = Invoke-RestMethod -Uri "http://localhost:3000/api/seats/A1/lock" -Method Post -Body $lockBody3 -ContentType "application/json"  
    $status = if(-not $lockResponse3.success) { "✅" } else { "❌ ISSUE" }
    Write-Host "$status $($lockResponse3.message)" -ForegroundColor $(if(-not $lockResponse3.success) { "Green" } else { "Red" })
} catch {
    Write-Host "❌ Error: $($_.Exception.Message)" -ForegroundColor Red
}

# Test 7: Final Statistics
Write-Host "`n7️⃣ Final System Statistics..." -ForegroundColor Cyan
try {
    $finalStats = Invoke-RestMethod -Uri "http://localhost:3000/api/seats/system/stats" -Method Get
    $stats = $finalStats.data
    Write-Host "📊 Available: $($stats.available) | Locked: $($stats.locked) | Booked: $($stats.booked)" -ForegroundColor White
} catch {
    Write-Host "❌ Failed to get statistics: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n🎉 API Testing Complete!" -ForegroundColor Green
Write-Host "`n💡 To test concurrent access manually:" -ForegroundColor Yellow
Write-Host "   Open multiple PowerShell windows and run lock commands simultaneously" -ForegroundColor White
Write-Host "   Example: `$body = @{ userId = 'user4' } | ConvertTo-Json; Invoke-RestMethod -Uri 'http://localhost:3000/api/seats/B1/lock' -Method Post -Body `$body -ContentType 'application/json'" -ForegroundColor Gray