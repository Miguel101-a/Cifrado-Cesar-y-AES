const ALFABETO = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ"; 

function cifrarCesar(texto, desplazamiento) {
  texto = texto.toUpperCase();
  let res = "";
  for (const c of texto) {
    const i = ALFABETO.indexOf(c);
    if (i === -1) res += c;
    else res += ALFABETO[(i + desplazamiento) % ALFABETO.length];
  }
  return res;
}

function descifrarCesar(texto, desplazamiento) {
  texto = texto.toUpperCase();
  let res = "";
  for (const c of texto) {
    const i = ALFABETO.indexOf(c);
    if (i === -1) res += c;
    else res += ALFABETO[(i - desplazamiento + ALFABETO.length) % ALFABETO.length];
  }
  return res;
}

function esTextoValidoParaCesar(texto) {
  const limpio = texto.replace(/\n/g, "").toUpperCase();
  return /^[A-ZÑ\s]+$/.test(limpio);
}

function esTextoValidoParaAES(texto) {
  return /^U2FsdGVkX1[a-zA-Z0-9+/=]+$/.test(texto.trim());
}

function cifrarAES(texto, clave) {
  return CryptoJS.AES.encrypt(texto, clave).toString();
}

function descifrarAES(texto, clave) {
  try {
    const bytes = CryptoJS.AES.decrypt(texto, clave);
    const original = bytes.toString(CryptoJS.enc.Utf8);
    return original || "[Error: clave incorrecta o texto no válido]";
  } catch (e) {
    return "[Error al descifrar]";
  }
}

const mensajeEl = document.getElementById("mensaje");
const desplEl = document.getElementById("desplazamiento");
const claveEl = document.getElementById("clave");
const resCesarEl = document.getElementById("res-cesar");
const resAesEl = document.getElementById("res-aes");
const tablaCompEl = document.getElementById("tabla-comparacion");

// botones
const btnCopiarCesar = document.getElementById("btn-copiar-cesar");
const btnCopiarAes = document.getElementById("btn-copiar-aes");
const btnPegar = document.getElementById("btn-pegar");
const btnLimpiar = document.getElementById("btn-limpiar");

function obtenerDesplazamiento() {
  const val = desplEl.value.trim();
  if (val === "") return null;
  const num = parseInt(val, 10);
  if (isNaN(num) || num < 1 || num > 27) return null;
  return num;
}

function copiarTexto(texto) {
  if (!texto) return;
  navigator.clipboard.writeText(texto).catch(() => {
    alert("No se pudo copiar.");
  });
}

function pegarEnMensaje() {
  if (!navigator.clipboard || !navigator.clipboard.readText) {
    alert("Tu navegador no permite pegar desde aquí.");
    return;
  }
  navigator.clipboard.readText().then((txt) => {
    mensajeEl.value = txt;
  }).catch(() => {
    alert("No se pudo pegar.");
  });
}

document.getElementById("btn-cifrar").addEventListener("click", () => {
  const texto = mensajeEl.value.trim();
  const despl = obtenerDesplazamiento();
  const clave = claveEl.value.trim();

  // validar mensaje
  if (!texto) {
    resCesarEl.textContent = "[Ingresa un mensaje para cifrar]";
    resAesEl.textContent = "[Ingresa un mensaje para cifrar]";
    tablaCompEl.innerHTML = "";
    return;
  }

  // César
  let cesar = "";
  if (despl === null) {
    resCesarEl.textContent = "[Error: desplazamiento César requerido (1–27)]";
  } else {
    cesar = cifrarCesar(texto, despl);
    resCesarEl.textContent = cesar;
  }

  // AES
  if (!clave) {
    resAesEl.textContent = "[Error: se requiere una clave AES]";
  } else {
    const aes = cifrarAES(texto, clave);
    resAesEl.textContent = aes;
  }

  // Tabla comparativa
  tablaCompEl.innerHTML = `
    <tr><td>César</td><td>${cesar ? cesar.length : 0}</td><td>Bajo</td></tr>
    <tr><td>AES</td><td>${clave ? cifrarAES(texto, clave).length : 0}</td><td>${clave ? "Alto" : "-"}</td></tr>
  `;
});

document.getElementById("btn-descifrar").addEventListener("click", () => {
  const texto = mensajeEl.value.trim();
  const despl = obtenerDesplazamiento();
  const clave = claveEl.value.trim();

  // validar mensaje
  if (!texto) {
    resCesarEl.textContent = "[Ingresa un mensaje para descifrar]";
    resAesEl.textContent = "[Ingresa un mensaje para descifrar]";
    tablaCompEl.innerHTML = "";
    return;
  }

  // César
  let cesarDesc = "";
  if (despl === null) {
    resCesarEl.textContent = "[Error: desplazamiento César requerido (1–27)]";
  } else if (esTextoValidoParaCesar(texto)) {
    cesarDesc = descifrarCesar(texto, despl);
    resCesarEl.textContent = cesarDesc;
  } else {
    resCesarEl.textContent = "";
  }

  // AES
  let aesDesc = "";
  if (!clave) {
    resAesEl.textContent = "[Error: se requiere una clave AES]";
  } else if (esTextoValidoParaAES(texto)) {
    aesDesc = descifrarAES(texto, clave);
    resAesEl.textContent = aesDesc;
  } else {
    resAesEl.textContent = "";
  }

  // Tabla comparativa
  tablaCompEl.innerHTML = `
    <tr><td>César (descifrado)</td><td>${cesarDesc ? cesarDesc.length : 0}</td><td>-</td></tr>
    <tr><td>AES (descifrado)</td><td>${aesDesc ? aesDesc.length : 0}</td><td>-</td></tr>
  `;
});

// copiar / pegar / limpiar
btnCopiarCesar.addEventListener("click", () => {
  copiarTexto(resCesarEl.textContent.trim());
});
btnCopiarAes.addEventListener("click", () => {
  copiarTexto(resAesEl.textContent.trim());
});
btnPegar.addEventListener("click", () => {
  pegarEnMensaje();
});
btnLimpiar.addEventListener("click", () => {
  mensajeEl.value = "";
  mensajeEl.focus();
});
