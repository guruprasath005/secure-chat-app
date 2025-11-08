const forge = require('node-forge');

/**
 * Generate RSA-2048 key pair
 * @returns {Object} { publicKey: string, privateKey: string }
 */
export function generateRSAKeyPair() {
  const keypair = forge.pki.rsa.generateKeyPair({ bits: 2048, e: 0x10001 });

  const publicKeyPem = forge.pki.publicKeyToPem(keypair.publicKey);
  const privateKeyPem = forge.pki.privateKeyToPem(keypair.privateKey);

  return {
    publicKey: publicKeyPem,
    privateKey: privateKeyPem
  };
}

/**
 * Generate random AES-256 key
 * @returns {string} Base64 encoded AES key
 */
function generateAESKey() {
  return forge.util.encode64(forge.random.getBytesSync(32)); // 256 bits
}

/**
 * Encrypt message using hybrid encryption (AES-256 + RSA-2048)
 * @param {string} message - Plain text message
 * @param {string} recipientPublicKeyPem - Recipient's RSA public key in PEM format
 * @returns {Object} { encryptedMessage: string, encryptedKey: string }
 */
export function encryptMessage(message, recipientPublicKeyPem) {
  try {
    // Generate random AES key for this message
    const aesKey = generateAESKey();
    const aesKeyBytes = forge.util.decode64(aesKey);

    // Generate random IV for AES
    const iv = forge.random.getBytesSync(16);

    // Encrypt message with AES-256-CBC
    const cipher = forge.cipher.createCipher('AES-CBC', aesKeyBytes);
    cipher.start({ iv: iv });
    cipher.update(forge.util.createBuffer(message, 'utf8'));
    cipher.finish();

    const encryptedMessageBytes = cipher.output.getBytes();
    const encryptedMessage = forge.util.encode64(iv + encryptedMessageBytes);

    // Encrypt AES key with recipient's RSA public key
    const publicKey = forge.pki.publicKeyFromPem(recipientPublicKeyPem);
    const encryptedKeyBytes = publicKey.encrypt(aesKeyBytes, 'RSA-OAEP', {
      md: forge.md.sha256.create(),
      mgf1: {
        md: forge.md.sha256.create()
      }
    });
    const encryptedKey = forge.util.encode64(encryptedKeyBytes);

    return {
      encryptedMessage,
      encryptedKey
    };
  } catch (error) {
    console.error('Encryption error:', error);
    throw new Error('Failed to encrypt message');
  }
}

/**
 * Decrypt message using hybrid encryption (AES-256 + RSA-2048)
 * @param {string} encryptedMessage - Base64 encoded encrypted message
 * @param {string} encryptedKey - Base64 encoded encrypted AES key
 * @param {string} privateKeyPem - User's RSA private key in PEM format
 * @returns {string} Decrypted plain text message
 */
export function decryptMessage(encryptedMessage, encryptedKey, privateKeyPem) {
  try {
    // Decrypt AES key using private RSA key
    const privateKey = forge.pki.privateKeyFromPem(privateKeyPem);
    const encryptedKeyBytes = forge.util.decode64(encryptedKey);
    const aesKeyBytes = privateKey.decrypt(encryptedKeyBytes, 'RSA-OAEP', {
      md: forge.md.sha256.create(),
      mgf1: {
        md: forge.md.sha256.create()
      }
    });

    // Decode encrypted message
    const encryptedData = forge.util.decode64(encryptedMessage);
    const iv = encryptedData.substring(0, 16);
    const encryptedMessageBytes = encryptedData.substring(16);

    // Decrypt message with AES
    const decipher = forge.cipher.createDecipher('AES-CBC', aesKeyBytes);
    decipher.start({ iv: iv });
    decipher.update(forge.util.createBuffer(encryptedMessageBytes));
    const success = decipher.finish();

    if (!success) {
      throw new Error('Decryption failed');
    }

    return decipher.output.toString('utf8');
  } catch (error) {
    console.error('Decryption error:', error);
    throw new Error('Failed to decrypt message');
  }
}

/**
 * Store private key securely in browser storage
 * @param {string} privateKey - Private key in PEM format
 */
export function storePrivateKey(privateKey) {
  // In production, consider using more secure storage like IndexedDB with encryption
  sessionStorage.setItem('privateKey', privateKey);
}

/**
 * Retrieve private key from browser storage
 * @returns {string|null} Private key in PEM format or null
 */
export function getPrivateKey() {
  return sessionStorage.getItem('privateKey');
}

/**
 * Clear private key from browser storage
 */
export function clearPrivateKey() {
  sessionStorage.removeItem('privateKey');
}
