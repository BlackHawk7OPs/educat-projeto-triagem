param(
  [ValidateSet("test", "production")]
  [string]$Mode = "production",

  [ValidateSet("erro-conteudo", "bug-plataforma", "duvida", "outro", "aleatorio")]
  [string]$Cenario = "erro-conteudo",

  [ValidateRange(1, 20)]
  [int]$Quantidade = 1,

  [string]$IdSolicitacao,

  [switch]$TestarDuplicidade
)

$ErrorActionPreference = "Stop"
[Console]::OutputEncoding = [System.Text.UTF8Encoding]::new()
$OutputEncoding = [System.Text.UTF8Encoding]::new()

$scriptNode = Join-Path $PSScriptRoot "enviar-webhook.mjs"
$argumentos = @($scriptNode, "--mode", $Mode, "--cenario", $Cenario, "--quantidade", $Quantidade)

if ($IdSolicitacao) {
  $argumentos += @("--id", $IdSolicitacao)
}

if ($TestarDuplicidade) {
  $argumentos += "--duplicidade"
}

& node @argumentos
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}
