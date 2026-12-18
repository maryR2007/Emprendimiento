// FUNCIÓN PARA MOSTRAR LOS MÓDULOS

function mostrarModulo(modulo) {

    const resultado = document.getElementById("resultado");

    resultado.innerHTML = `
        <h2>${modulo}</h2>
        <p>Bienvenido al módulo de ${modulo}.</p>
        <p>Próximamente podrás administrar esta sección.</p>
    `;

    console.log("Módulo seleccionado:", modulo);
}

// MENSAJE DE INICIO

console.log("COOKIE MANAGER iniciado correctamente 🍪");