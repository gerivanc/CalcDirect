/*
 * CalcDirect — configuração pública.
 * Este arquivo é servido ao navegador: NUNCA coloque chaves, tokens ou segredos aqui.
 * (O CI bloqueia o deploy se encontrar padrões de segredo.)
 */
(function (root) {
  'use strict';
  root.CalcConfig = Object.freeze({
    appName: 'CalcDirect',
    version: '1.4.0',
    historyLimit: 50,      // contas guardadas no histórico
    vibrateMs: 6,          // retorno tátil ao tocar (0 desliga)
    defaultDeg: true,      // true = graus, false = radianos
    storagePrefix: 'calc.' // prefixo das chaves no localStorage
  });
})(self);
