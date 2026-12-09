@echo off
rem Makes the private key Codemagic uses to create your Apple distribution certificate.
rem The key is saved OUTSIDE the project folder so it never gets uploaded to GitHub.
setlocal
set "KEYFILE=%USERPROFILE%\Documents\JapaneseTutor-signing-key.pem"
if exist "%KEYFILE%" (
  echo A signing key already exists at %KEYFILE%
) else (
  ssh-keygen -t rsa -b 2048 -m PEM -N "" -q -f "%KEYFILE%"
  del "%KEYFILE%.pub" 2>nul
)
if not exist "%KEYFILE%" (echo Could not create the key. Is the Windows OpenSSH client installed? & pause & exit /b 1)
clip < "%KEYFILE%"
echo.
echo Done. The key is saved at:
echo   %KEYFILE%
echo and has been COPIED to your clipboard.
echo.
echo In Codemagic, paste it as the value of CERTIFICATE_PRIVATE_KEY (tick Secure).
echo Keep this file private and backed up. Do not share it.
pause
