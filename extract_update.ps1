$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
python "$ScriptDir\extract_update.py" @args
exit $LASTEXITCODE
