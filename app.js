// ======================================
// GALLETAS DE LA ABUELA
// SISTEMA DE ADMINISTRACIÓN
// ======================================

// BASE DE DATOS LOCAL DEL NAVEGADOR

let ingredientes = JSON.parse(
    localStorage.getItem("ingredientes") || "[]"
);

let pedidos = JSON.parse(
    localStorage.getItem("pedidos") || "[]"
);

let produccion = JSON.parse(
    localStorage.getItem("produccion") || "[]"
);


// FORMATO DE DINERO COLOMBIANO

function dinero(valor) {
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    }).format(valor);
}

function convertirPesos(valor) {
    const texto = String(valor).trim();
    if (!texto) return NaN;

    return Number(texto.replace(/\./g, ""));
}

// GUARDAR INFORMACIÓN

function guardarDatos() {
    localStorage.setItem("ingredientes", JSON.stringify(ingredientes));
    localStorage.setItem("pedidos", JSON.stringify(pedidos));
    localStorage.setItem("produccion", JSON.stringify(produccion));
}


// CAMBIAR ENTRE MÓDULOS

document.querySelectorAll("[data-seccion]").forEach(boton => {

    boton.addEventListener("click", () => {

        const destino = boton.dataset.seccion;

        document.querySelectorAll(".seccion").forEach(seccion => {
            seccion.classList.remove("activa");
        });

        document.getElementById(destino).classList.add("activa");

        actualizarTodo();
    });

});


// REGISTRAR INGREDIENTES

document.getElementById("formIngrediente")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const nombre = document.getElementById("nombreIngrediente").value.trim();
    const cantidad = Number(document.getElementById("cantidadIngrediente").value);
    const unidad = document.getElementById("unidadIngrediente").value.trim();
    const precio = convertirPesos(document.getElementById("precioIngrediente").value);

    // CONVERTIR PRECIOS CON PUNTOS A NÚMEROS CORRECTOS

function convertirPesos(valor) {
    return Number(
        String(valor).replace(/\D/g, "")
    );
}


    if (!nombre || !unidad || cantidad <= 0 || precio < 0) {
        alert("Verifica los datos del ingrediente.");
        return;
    }

    ingredientes.push({
        id: Date.now(),
        nombre,
        cantidad,
        unidad,
        precio
    });

    guardarDatos();
    this.reset();
    actualizarTodo();

    alert("Ingrediente registrado correctamente.");
});


// REGISTRAR PEDIDOS

document.getElementById("formPedido")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const cliente = document.getElementById("nombreCliente").value.trim();
    const cantidad = Number(document.getElementById("cantidadGalletas").value);
    const precio = convertirPesos(document.getElementById("precioUnidad").value);

    if (!cliente || cantidad <= 0 || precio < 0) {
        alert("Verifica los datos del pedido.");
        return;
    }

    pedidos.push({
        id: Date.now(),
        fecha: new Date().toLocaleDateString("es-CO"),
        cliente,
        cantidad,
        precio,
        total: cantidad * precio,
        vendido: false
    });

    guardarDatos();
    this.reset();
    actualizarTodo();

    alert("Pedido registrado correctamente.");
});


// REGISTRAR PRODUCCIÓN

document.getElementById("formProduccion")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const cantidad = Number(
        document.getElementById("cantidadProduccion").value
    );

    if (cantidad <= 0) {
        alert("Ingresa una cantidad válida.");
        return;
    }

    produccion.push({
        id: Date.now(),
        cantidad
    });

    guardarDatos();
    this.reset();
    actualizarTodo();

    alert("Producción registrada correctamente.");
});


// ACCIONES DE LAS TABLAS

document.addEventListener("click", function(event) {

    const boton = event.target.closest("[data-accion]");

    if (!boton) return;

    const accion = boton.dataset.accion;
    const id = Number(boton.dataset.id);

    if (accion === "eliminar-ingrediente") {

        if (confirm("¿Deseas eliminar este ingrediente?")) {
            ingredientes = ingredientes.filter(item => item.id !== id);
        }

    }

    if (accion === "eliminar-pedido") {

        if (confirm("¿Deseas eliminar este pedido?")) {
            pedidos = pedidos.filter(item => item.id !== id);
        }

    }

    if (accion === "vender-pedido") {

        const pedido = pedidos.find(item => item.id === id);

        const disponibles = totalProducido() - totalVendido();

        if (pedido && !pedido.vendido) {

            if (pedido.cantidad > disponibles) {
                alert("No hay suficientes galletas disponibles. Registra más producción.");
                return;
            }

            pedido.vendido = true;

            alert("Pedido marcado como vendido.");
        }
    }

    guardarDatos();
    actualizarTodo();
});


// CÁLCULOS GENERALES

function totalIngredientes() {
    return ingredientes.reduce((suma, item) => suma + item.precio, 0);
}

function totalProducido() {
    return produccion.reduce((suma, item) => suma + item.cantidad, 0);
}

function totalVendido() {
    return pedidos
        .filter(pedido => pedido.vendido)
        .reduce((suma, pedido) => suma + pedido.cantidad, 0);
}

function totalVentas() {
    return pedidos
        .filter(pedido => pedido.vendido)
        .reduce((suma, pedido) => suma + pedido.total, 0);
}

function ganancia() {
    return totalVentas() - totalIngredientes();
}


// MOSTRAR INGREDIENTES

function mostrarIngredientes() {

    const tabla = document.getElementById("tablaIngredientes");

    tabla.innerHTML = "";

    ingredientes.forEach(item => {

        tabla.innerHTML += `
            <tr>
                <td>${escapar(item.nombre)}</td>
                <td>${item.cantidad}</td>
                <td>${escapar(item.unidad)}</td>
                <td>${dinero(item.precio)}</td>
                <td>
                    <button data-accion="eliminar-ingrediente"
                        data-id="${item.id}">
                        Eliminar
                    </button>
                </td>
            </tr>
        `;
    });

    document.getElementById("totalIngredientes").textContent =
        dinero(totalIngredientes());
}


// MOSTRAR PEDIDOS

function mostrarPedidos() {

    const tabla = document.getElementById("tablaPedidos");

    tabla.innerHTML = "";

    pedidos.forEach(pedido => {

        tabla.innerHTML += `
            <tr>
                <td>${pedido.fecha}</td>
                <td>${escapar(pedido.cliente)}</td>
                <td>${pedido.cantidad}</td>
                <td>${dinero(pedido.precio)}</td>
                <td>${dinero(pedido.total)}</td>
                <td>${pedido.vendido ? "Vendido" : "Pendiente"}</td>
                <td>
                    ${pedido.vendido ? "" : `
                        <button data-accion="vender-pedido"
                            data-id="${pedido.id}">
                            Marcar vendido
                        </button>
                    `}
                    <button data-accion="eliminar-pedido"
                        data-id="${pedido.id}">
                        Eliminar
                    </button>
                </td>
            </tr>
        `;
    });

    const suma = pedidos.reduce(
        (total, pedido) => total + pedido.total, 0
    );

    document.getElementById("totalPedidos").textContent =
        dinero(suma);
}


// MOSTRAR PRODUCCIÓN

function mostrarProduccion() {

    document.getElementById("totalProducido").textContent =
        totalProducido() + " galletas";

    document.getElementById("totalVendido").textContent =
        totalVendido() + " galletas";

    document.getElementById("totalDisponible").textContent =
        (totalProducido() - totalVendido()) + " galletas";
}


// MOSTRAR GANANCIAS

function mostrarGanancias() {

    document.getElementById("gananciaGastos").textContent =
        dinero(totalIngredientes());

    document.getElementById("gananciaVentas").textContent =
        dinero(totalVentas());

    document.getElementById("gananciaFinal").textContent =
        dinero(ganancia());
}


// MOSTRAR HISTORIAL

function mostrarHistorial() {

    const tabla = document.getElementById("tablaHistorial");

    tabla.innerHTML = "";

    pedidos.forEach(pedido => {

        tabla.innerHTML += `
            <tr>
                <td>${pedido.fecha}</td>
                <td>${escapar(pedido.cliente)}</td>
                <td>${pedido.cantidad}</td>
                <td>${dinero(pedido.total)}</td>
                <td>${pedido.vendido ? "Vendido" : "Pendiente"}</td>
            </tr>
        `;
    });
}


// MOSTRAR REPORTES

function mostrarReportes() {

    document.getElementById("reportePedidos").textContent =
        pedidos.length;

    document.getElementById("reporteGalletas").textContent =
        totalVendido();

    document.getElementById("reporteIngresos").textContent =
        dinero(totalVentas());

    document.getElementById("reporteGanancia").textContent =
        dinero(ganancia());
}


// ACTUALIZAR TODA LA APLICACIÓN

function actualizarTodo() {

    document.getElementById("resumenGastos").textContent =
        dinero(totalIngredientes());

    document.getElementById("resumenVentas").textContent =
        dinero(totalVentas());

    document.getElementById("resumenGanancia").textContent =
        dinero(ganancia());

    document.getElementById("resumenProduccion").textContent =
        totalProducido();

    mostrarIngredientes();
    mostrarPedidos();
    mostrarProduccion();
    mostrarGanancias();
    mostrarHistorial();
    mostrarReportes();
}


// PROTEGER LOS TEXTOS INGRESADOS

function escapar(texto) {
    return String(texto).replace(/[&<>"']/g, caracter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[caracter]);
}


// INICIAR APLICACIÓN

actualizarTodo();

console.log("Galletas de la Abuela está funcionando 🍪");

function formatoPesos(valor) {
    return new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    }).format(valor);
}

totalGastadoElemento.textContent = formatoPesos(totalGastado);

