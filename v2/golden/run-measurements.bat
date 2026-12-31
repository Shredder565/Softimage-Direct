@echo off
rem AfterImage measurement run: starts Softimage without a window, runs the tests, writes results.txt next to this file.
echo Running the AfterImage measurements in Softimage. This can take several minutes...
call "C:\Program Files\Autodesk\Softimage 2015 SP2\Application\bin\xsibatch.bat" -script "%~dp0run.vbs" > "%~dp0log.txt" 2>&1
echo Finished. You can close this window.
pause
