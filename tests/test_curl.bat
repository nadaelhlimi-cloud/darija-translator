@echo off
REM tests of my service with curl (wildfly must be started before)
REM to run it : open a terminal in the tests folder and type test_curl.bat
chcp 65001 >nul
set URL=http://localhost:8080/darija-translator-service/api/translator

REM 1. GET : public, no password -> 200
echo === 1. GET (public) ===
curl.exe -v %URL%
echo.

REM 2. translate without password -> 401
echo === 2. translate without password (we wait 401) ===
curl.exe -v -X POST -H "Content-Type: text/plain" -d "Good morning" %URL%/translate
echo.

REM 3. translate with the user test -> 200 + the darija translation
echo === 3. translate with test/Test@1234 (we wait 200) ===
curl.exe -v -u test:Test@1234 -X POST -H "Content-Type: text/plain; charset=UTF-8" -d "Good morning my friend" %URL%/translate
echo.

REM 4. bonus : darija -> english with the user test -> 200 + the english translation
echo === 4. darija to english with test/Test@1234 (we wait 200) ===
curl.exe -v -u test:Test@1234 -X POST -H "Content-Type: text/plain; charset=UTF-8" -d "salam, labas?" %URL%/to-english
echo.
pause
