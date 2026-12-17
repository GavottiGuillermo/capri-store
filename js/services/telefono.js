function normalizePhoneNumber(phone) {
  if (!phone || typeof phone !== 'string') {
    console.log('🔍 Número inválido:', phone);
    return null;
  }

  // Remover todos los caracteres no numéricos
  let cleanNumber = phone.replace(/\D/g, '');
  console.log('🔍 Número limpio:', cleanNumber);

  // Si empieza con 54 (Argentina), mantenerlo
  if (cleanNumber.startsWith('54')) {
    // Si tiene 13 dígitos (549xxxxxxxxx), está correcto
    if (cleanNumber.length === 13) {
      console.log('✅ Número argentino completo:', cleanNumber);
      return cleanNumber;
    }
    // Si tiene 12 dígitos (54xxxxxxxxxx), agregar el 9
    if (cleanNumber.length === 12) {
      const normalized = '549' + cleanNumber.substring(2);
      console.log('✅ Número argentino normalizado (agregado 9):', normalized);
      return normalized;
    }
  }

  // Si empieza solo con 9 (formato local argentino 9xxxxxxxxxx)
  if (cleanNumber.startsWith('9') && cleanNumber.length === 11) {
    const normalized = '54' + cleanNumber;
    console.log('✅ Número local argentino normalizado:', normalized);
    return normalized;
  }

  // Si es número local sin 9 (xxxxxxxxxx - 10 dígitos)
  if (cleanNumber.length === 10) {
    const normalized = '549' + cleanNumber;
    console.log('✅ Número local sin 9 normalizado:', normalized);
    return normalized;
  }

  // Si ya tiene 13 dígitos pero no empieza con 54, puede ser otro formato
  if (cleanNumber.length === 13) {
    console.log('⚠️ Número de 13 dígitos no argentino:', cleanNumber);
    return cleanNumber; // Devolver tal como está
  }

  console.log('❌ Formato de número no reconocido:', cleanNumber);
  return cleanNumber; // Devolver lo que se pueda
}

module.exports = { normalizePhoneNumber };
