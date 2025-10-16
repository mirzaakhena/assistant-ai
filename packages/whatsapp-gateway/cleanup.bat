@echo off
echo Cleaning up WhatsApp session...

REM Kill any Chrome processes
taskkill /F /IM chrome.exe /T 2>nul
taskkill /F /IM node.exe /T 2>nul

REM Wait a bit
timeout /t 2 /nobreak >nul

REM Remove session folder
if exist .wwebjs_auth (
    echo Removing .wwebjs_auth folder...
    rmdir /s /q .wwebjs_auth
    echo Done!
) else (
    echo No .wwebjs_auth folder found.
)

echo.
echo Cleanup complete! You can now run the test again.
echo.
pause
