#!/usr/bin/env node

/**
 * CLI Tool para gerenciar API Keys do MCP Server
 * Uso: node scripts/manage-keys.js [comando]
 */

import crypto from 'crypto';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { resolve } from 'path';

const KEYS_FILE = resolve(process.cwd(), '.mcp-keys.json');

// Gera uma nova API Key segura
function generateApiKey() {
  return `mcp_${crypto.randomBytes(32).toString('hex')}`;
}

// Carrega as chaves do arquivo
function loadKeys() {
  if (!existsSync(KEYS_FILE)) {
    return [];
  }
  const content = readFileSync(KEYS_FILE, 'utf-8');
  return JSON.parse(content);
}

// Salva as chaves no arquivo
function saveKeys(keys) {
  writeFileSync(KEYS_FILE, JSON.stringify(keys, null, 2), 'utf-8');
}

// Comando: gerar nova API key
function generateKey(role, description, options = {}) {
  const key = generateApiKey();
  const keyConfig = {
    key,
    role: role || 'user',
    description: description || `Key gerada em ${new Date().toISOString()}`,
    allowedTools: options.allowedTools || [],
    rateLimit: {
      maxRequests: options.maxRequests || (role === 'admin' ? 200 : role === 'user' ? 100 : 50),
      windowMs: 60000, // 1 minuto
    },
  };

  if (options.allowedIps) {
    keyConfig.allowedIps = options.allowedIps.split(',');
  }

  const keys = loadKeys();
  keys.push(keyConfig);
  saveKeys(keys);

  console.log('\n✅ Nova API Key gerada com sucesso!\n');
  console.log(`Key: ${key}`);
  console.log(`Role: ${keyConfig.role}`);
  console.log(`Description: ${keyConfig.description}`);
  console.log(`Rate Limit: ${keyConfig.rateLimit.maxRequests} requisições/minuto`);
  
  if (keyConfig.allowedIps) {
    console.log(`IPs Permitidos: ${keyConfig.allowedIps.join(', ')}`);
  }
  
  console.log('\n📋 Para usar esta key, adicione ao .env:');
  console.log(`MCP_API_KEY=${key}`);
  console.log('\nOu configure MCP_API_KEYS com o JSON completo\n');

  return keyConfig;
}

// Comando: listar todas as keys
function listKeys() {
  const keys = loadKeys();
  
  if (keys.length === 0) {
    console.log('Nenhuma API Key configurada.');
    return;
  }

  console.log(`\n📋 API Keys configuradas (${keys.length}):\n`);
  
  keys.forEach((keyConfig, index) => {
    const maskedKey = `${keyConfig.key.substring(0, 8)}...${keyConfig.key.substring(keyConfig.key.length - 4)}`;
    console.log(`${index + 1}. ${maskedKey}`);
    console.log(`   Role: ${keyConfig.role}`);
    console.log(`   Description: ${keyConfig.description}`);
    console.log(`   Rate Limit: ${keyConfig.rateLimit.maxRequests} req/min`);
    if (keyConfig.allowedIps) {
      console.log(`   IPs Permitidos: ${keyConfig.allowedIps.join(', ')}`);
    }
    console.log('');
  });
}

// Comando: remover uma key
function removeKey(keyOrIndex) {
  const keys = loadKeys();
  
  if (keys.length === 0) {
    console.log('Nenhuma API Key configurada.');
    return;
  }

  let removed = false;
  let filteredKeys;

  // Tentar remover por índice
  if (!isNaN(keyOrIndex)) {
    const index = parseInt(keyOrIndex) - 1;
    if (index >= 0 && index < keys.length) {
      filteredKeys = keys.filter((_, i) => i !== index);
      removed = true;
    }
  } else {
    // Remover por key completa ou parcial
    filteredKeys = keys.filter(k => !k.key.includes(keyOrIndex));
    removed = filteredKeys.length < keys.length;
  }

  if (removed) {
    saveKeys(filteredKeys);
    console.log('✅ API Key removida com sucesso!');
  } else {
    console.log('❌ API Key não encontrada.');
  }
}

// Comando: exportar para variável de ambiente
function exportKeys() {
  const keys = loadKeys();
  
  if (keys.length === 0) {
    console.log('Nenhuma API Key configurada.');
    return;
  }

  const envVar = JSON.stringify(keys);
  console.log('\n📋 Adicione ao seu .env:\n');
  console.log(`MCP_API_KEYS='${envVar}'`);
  console.log('');
}

// Exibir ajuda
function showHelp() {
  console.log(`
🔑 Gerenciador de API Keys - MCP Evolution API

Comandos:
  generate <role> <description> [options]
      Gera uma nova API Key
      Roles: admin, user, readonly
      Options:
        --ips=<ip1,ip2>           IPs permitidos
        --max-requests=<num>      Requisições por minuto
        --tools=<tool1,tool2>     Ferramentas específicas permitidas

  list
      Lista todas as API Keys configuradas (mascaradas)

  remove <key|index>
      Remove uma API Key pelo valor ou índice

  export
      Exporta todas as keys no formato MCP_API_KEYS

  help
      Exibe esta ajuda

Exemplos:
  node scripts/manage-keys.js generate admin "Admin production key"
  node scripts/manage-keys.js generate user "Chatbot key" --ips=10.0.0.1,10.0.0.2
  node scripts/manage-keys.js list
  node scripts/manage-keys.js remove 1
  node scripts/manage-keys.js export

Arquivo de configuração: .mcp-keys.json
`);
}

// Main
const args = process.argv.slice(2);
const command = args[0];

switch (command) {
  case 'generate':
  case 'gen': {
    const role = args[1];
    const description = args[2];
    const options = {};
    
    // Parse options
    for (let i = 3; i < args.length; i++) {
      if (args[i].startsWith('--ips=')) {
        options.allowedIps = args[i].replace('--ips=', '');
      } else if (args[i].startsWith('--max-requests=')) {
        options.maxRequests = parseInt(args[i].replace('--max-requests=', ''));
      } else if (args[i].startsWith('--tools=')) {
        options.allowedTools = args[i].replace('--tools=', '').split(',');
      }
    }
    
    generateKey(role, description, options);
    break;
  }

  case 'list':
  case 'ls':
    listKeys();
    break;

  case 'remove':
  case 'rm':
  case 'delete':
    if (!args[1]) {
      console.log('❌ Forneça o índice ou valor da key para remover');
    } else {
      removeKey(args[1]);
    }
    break;

  case 'export':
    exportKeys();
    break;

  case 'help':
  case '--help':
  case '-h':
  default:
    showHelp();
}
