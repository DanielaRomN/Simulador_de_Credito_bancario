// Constantes globales
const IVA_VALOR = 0.16;
let datosSimulacionActual = null;

// Esperar a que el DOM esté completamente cargado
document.addEventListener('DOMContentLoaded', function() {
    // Configurar eventos
    const btnCalcular = document.getElementById('btn-calcular');
    const btnLimpiar = document.getElementById('btn-limpiar');
    const btnImprimir = document.getElementById('btn-imprimir');
    
    if (btnCalcular) btnCalcular.addEventListener('click', procesarSimulacion);
    if (btnLimpiar) btnLimpiar.addEventListener('click', limpiarFormulario);
    if (btnImprimir) btnImprimir.addEventListener('click', imprimirTabla);
});

function procesarSimulacion() {
    try {
        // Obtener valores del formulario
        const nombreCliente = document.getElementById('cliente')?.value.trim();
        const montoInput = parseFloat(document.getElementById('monto')?.value);
        const comisionInput = parseFloat(document.getElementById('comision')?.value);
        const tasaSelect = document.getElementById('tasa');
        const tasaAnualInput = parseFloat(tasaSelect?.value);
        const plazoSelect = document.getElementById('plazo');
        const plazoMeses = parseInt(plazoSelect?.value);
        
        // Validaciones de campos obligatorios
        if (!nombreCliente) {
            mostrarAlerta('Por favor, ingrese el nombre completo del cliente');
            return;
        }
        
        if (isNaN(montoInput) || montoInput <= 0) {
            mostrarAlerta('Por favor, ingrese un monto de crédito válido (mayor a 0)');
            return;
        }
        
        if (isNaN(comisionInput) || comisionInput < 0) {
            mostrarAlerta('Por favor, ingrese una comisión por apertura válida');
            return;
        }
        
        if (isNaN(tasaAnualInput) || tasaAnualInput <= 0) {
            mostrarAlerta('Por favor, seleccione una tasa de interés anual válida');
            return;
        }
        
        if (isNaN(plazoMeses) || plazoMeses <= 0) {
            mostrarAlerta('Por favor, seleccione un plazo de financiamiento válido');
            return;
        }
        
        // Cálculos financieros
        const montoCredito = montoInput;
        const comisionApertura = comisionInput;
        const tasaMensual = (tasaAnualInput / 100) / 12;
        const amortizacionCapital = montoCredito / plazoMeses;
        
        let saldoInsoluto = montoCredito;
        let totalIntereses = 0;
        let totalIVA = 0;
        let totalPagos = 0;
        let tablaData = [];
        
        // Generar tabla de amortización
        for (let periodo = 1; periodo <= plazoMeses; periodo++) {
            const interesPeriodo = saldoInsoluto * tasaMensual;
            const ivaPeriodo = interesPeriodo * IVA_VALOR;
            const pagoMensual = amortizacionCapital + interesPeriodo + ivaPeriodo;
            
            totalIntereses += interesPeriodo;
            totalIVA += ivaPeriodo;
            totalPagos += pagoMensual;
            
            tablaData.push({
                periodo: periodo,
                saldoInsoluto: saldoInsoluto,
                amortizacion: amortizacionCapital,
                interes: interesPeriodo,
                iva: ivaPeriodo,
                pagoTotal: pagoMensual
            });
            
            saldoInsoluto -= amortizacionCapital;
            if (saldoInsoluto < 0) saldoInsoluto = 0;
        }
        
        // Monto total a pagar (incluye comisión)
        const montoTotalConComision = totalPagos + comisionApertura;
        
        // Cálculo del CAT (simplificado)
        const catCalculado = calcularCAT(montoCredito, totalPagos + comisionApertura, plazoMeses);
        
        // Total de ganancia del banco (intereses + IVA + comisión)
        const totalGanancia = totalIntereses + totalIVA + comisionApertura;
        
        // Guardar datos para impresión
        datosSimulacionActual = {
            cliente: nombreCliente,
            monto: montoCredito,
            comision: comisionApertura,
            plazo: plazoMeses,
            tasa: tasaAnualInput,
            cat: catCalculado,
            totalGanancia: totalGanancia,
            totalPagos: totalPagos,
            tabla: tablaData
        };
        
        // Actualizar campo CAT
        const catField = document.getElementById('cat');
        if (catField) catField.value = catCalculado.toFixed(2) + '%';
        
        // Mostrar secciones
        mostrarResultados();
        
        // Renderizar estadísticas
        renderizarEstadisticas(montoCredito, comisionApertura, totalGanancia, plazoMeses, tasaAnualInput, catCalculado);
        
        // Renderizar tabla
        renderizarTabla(tablaData);
        
    } catch (error) {
        console.error('Error en la simulación:', error);
        mostrarAlerta('Ocurrió un error al procesar la simulación. Verifique los datos ingresados.');
    }
}

function calcularCAT(monto, totalPagar, meses) {
    // CAT simplificado: (Total a pagar / Monto prestado - 1) * 100 * (12/meses)
    if (monto <= 0 || meses <= 0) return 0;
    const proporcion = (totalPagar / monto) - 1;
    const catAnual = proporcion * (12 / meses) * 100;
    return Math.max(0, catAnual);
}

function renderizarEstadisticas(monto, comision, ganancia, plazo, tasa, cat) {
    const statsGrid = document.getElementById('stats-grid');
    if (!statsGrid) return;
    
    const fechaActual = new Date();
    const fechaTermino = new Date();
    fechaTermino.setMonth(fechaTermino.getMonth() + plazo);
    
    statsGrid.innerHTML = `
        <div class="stat-card">
            <div class="stat-label">CLIENTE</div>
            <div class="stat-value">${escapeHTML(datosSimulacionActual.cliente)}</div>
            <div class="stat-sub">Beneficiario del crédito</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">MONTO DEL CRÉDITO</div>
            <div class="stat-value">$${formatearMoneda(monto)}</div>
            <div class="stat-sub">Capital inicial otorgado</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">COMISIÓN POR APERTURA</div>
            <div class="stat-value">$${formatearMoneda(comision)}</div>
            <div class="stat-sub">Cargo único al inicio</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">TOTAL DE GANANCIA</div>
            <div class="stat-value">$${formatearMoneda(ganancia)}</div>
            <div class="stat-sub">Intereses + IVA + Comisión</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">PLAZO DEL CRÉDITO</div>
            <div class="stat-value">${plazo} MESES</div>
            <div class="stat-sub">${Math.floor(plazo/12)} años ${plazo%12} meses</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">TASA DE INTERÉS ANUAL</div>
            <div class="stat-value">${tasa.toFixed(2)}%</div>
            <div class="stat-sub">Tasa ordinaria anual seleccionada</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">CAT / COSTO ANUAL TOTAL</div>
            <div class="stat-value">${cat.toFixed(2)}%</div>
            <div class="stat-sub">Sin IVA incluido (referencia)</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">FECHA ESTIMADA DE INICIO</div>
            <div class="stat-value">${formatDate(fechaActual)}</div>
            <div class="stat-sub">Primera mensualidad</div>
        </div>
        <div class="stat-card">
            <div class="stat-label">FECHA ESTIMADA DE TÉRMINO</div>
            <div class="stat-value">${formatDate(fechaTermino)}</div>
            <div class="stat-sub">Última mensualidad</div>
        </div>
    `;
}

function renderizarTabla(tablaData) {
    const tablaBody = document.getElementById('tabla-body');
    if (!tablaBody) return;
    
    tablaBody.innerHTML = '';
    
    const fechaBase = new Date();
    
    tablaData.forEach((fila, index) => {
        const fechaPago = new Date(fechaBase);
        fechaPago.setMonth(fechaBase.getMonth() + (index + 1));
        
        const row = document.createElement('tr');
        
        row.innerHTML = `
            <td>${fila.periodo}</td>
            <td>${formatDate(fechaPago)}</td>
            <td>$${formatearMoneda(fila.saldoInsoluto)}</td>
            <td>$${formatearMoneda(fila.amortizacion)}</td>
            <td>$${formatearMoneda(fila.interes)}</td>
            <td>$${formatearMoneda(fila.iva)}</td>
            <td><strong>$${formatearMoneda(fila.pagoTotal)}</strong></td>
        `;
        
        tablaBody.appendChild(row);
    });
}

function mostrarResultados() {
    const resultsSection = document.getElementById('results-section');
    const amortizationSection = document.getElementById('amortization-section');
    
    if (resultsSection) resultsSection.style.display = 'block';
    if (amortizationSection) amortizationSection.style.display = 'block';
    
    // Scroll suave hacia resultados
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function limpiarFormulario() {
    // Limpiar campos del formulario
    const cliente = document.getElementById('cliente');
    const monto = document.getElementById('monto');
    const comision = document.getElementById('comision');
    const tasa = document.getElementById('tasa');
    const plazo = document.getElementById('plazo');
    const cat = document.getElementById('cat');
    
    if (cliente) cliente.value = '';
    if (monto) monto.value = '';
    if (comision) comision.value = '';
    if (tasa) tasa.selectedIndex = 0;
    if (plazo) plazo.selectedIndex = 0;
    if (cat) cat.value = '';
    
    // Ocultar secciones de resultados
    const resultsSection = document.getElementById('results-section');
    const amortizationSection = document.getElementById('amortization-section');
    
    if (resultsSection) resultsSection.style.display = 'none';
    if (amortizationSection) amortizationSection.style.display = 'none';
    
    // Limpiar tabla
    const tablaBody = document.getElementById('tabla-body');
    if (tablaBody) tablaBody.innerHTML = '';
    
    // Limpiar estadísticas
    const statsGrid = document.getElementById('stats-grid');
    if (statsGrid) statsGrid.innerHTML = '';
    
    // Limpiar datos guardados
    datosSimulacionActual = null;
    
    // Enfocar primer campo
    if (cliente) cliente.focus();
    
    mostrarAlerta('Formulario limpiado correctamente', 'info');
}

function imprimirTabla() {
    if (!datosSimulacionActual || datosSimulacionActual.tabla.length === 0) {
        mostrarAlerta('No hay datos para imprimir. Realice una simulación primero.');
        return;
    }
    
    // Crear contenido para impresión
    const contenidoImpresion = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Reporte de Amortización - ${datosSimulacionActual.cliente}</title>
            <style>
                * { margin: 0; padding: 0; box-sizing: border-box; }
                body {
                    font-family: 'Segoe UI', Arial, sans-serif;
                    padding: 40px 30px;
                    background: white;
                }
                .print-header {
                    text-align: center;
                    margin-bottom: 30px;
                    padding-bottom: 20px;
                    border-bottom: 3px solid #003b73;
                }
                .print-header h1 {
                    color: #003b73;
                    font-size: 24px;
                    margin-bottom: 8px;
                }
                .print-header p {
                    color: #4a5568;
                    font-size: 12px;
                }
                .info-cliente {
                    background: #f5f7fa;
                    padding: 15px 20px;
                    margin-bottom: 25px;
                    border-left: 4px solid #c9a03d;
                    display: flex;
                    flex-wrap: wrap;
                    gap: 20px;
                }
                .info-item {
                    flex: 1;
                    min-width: 200px;
                }
                .info-label {
                    font-size: 11px;
                    text-transform: uppercase;
                    color: #718096;
                    font-weight: 600;
                }
                .info-value {
                    font-size: 16px;
                    font-weight: 700;
                    color: #003b73;
                    margin-top: 5px;
                }
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 20px;
                    font-size: 11px;
                }
                th {
                    background: #003b73;
                    color: white;
                    padding: 10px 8px;
                    text-align: center;
                    border: 1px solid #004a80;
                }
                td {
                    padding: 8px 6px;
                    text-align: center;
                    border-bottom: 1px solid #e2e8f0;
                }
                .footer {
                    margin-top: 30px;
                    text-align: center;
                    font-size: 10px;
                    color: #718096;
                    border-top: 1px solid #e2e8f0;
                    padding-top: 20px;
                }
                @media print {
                    body { padding: 0; }
                    .no-print { display: none; }
                }
            </style>
        </head>
        <body>
            <div class="print-header">
                <h1>SIMULADOR DE CRÉDITO PERSONAL - REPORTE DE AMORTIZACIÓN</h1>
                <p>Documento generado con sistema de amortización constante | IVA aplicado al 16% sobre intereses</p>
            </div>
            
            <div class="info-cliente">
                <div class="info-item">
                    <div class="info-label">CLIENTE</div>
                    <div class="info-value">${escapeHTML(datosSimulacionActual.cliente)}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">MONTO DEL CRÉDITO</div>
                    <div class="info-value">$${formatearMoneda(datosSimulacionActual.monto)}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">COMISIÓN POR APERTURA</div>
                    <div class="info-value">$${formatearMoneda(datosSimulacionActual.comision)}</div>
                </div>
                <div class="info-item">
                    <div class="info-label">PLAZO</div>
                    <div class="info-value">${datosSimulacionActual.plazo} MESES</div>
                </div>
                <div class="info-item">
                    <div class="info-label">TASA ANUAL</div>
                    <div class="info-value">${datosSimulacionActual.tasa}%</div>
                </div>
                <div class="info-item">
                    <div class="info-label">CAT</div>
                    <div class="info-value">${datosSimulacionActual.cat.toFixed(2)}%</div>
                </div>
                <div class="info-item">
                    <div class="info-label">TOTAL DE GANANCIA</div>
                    <div class="info-value">$${formatearMoneda(datosSimulacionActual.totalGanancia)}</div>
                </div>
            </div>
            
            <h3 style="margin: 20px 0 10px 0; color: #003b73;">TABLA DE AMORTIZACIÓN DETALLADA</h3>
            
            <table>
                <thead>
                    <tr><th>No.</th><th>FECHA</th><th>SALDO INSOLUTO</th><th>AMORTIZACIÓN</th><th>INTERÉS</th><th>IVA (16%)</th><th>PAGO TOTAL</th></tr>
                </thead>
                <tbody>
                    ${generarFilasTablaImpresion(datosSimulacionActual.tabla)}
                </tbody>
            </table>
            
            <div class="footer"
                <p>Documento generado el ${new Date().toLocaleString()}</p>
                <p>Daniela Romero Nava Simulador de Credito bancario.</p>
            </div>
            
            <div class="no-print" style="text-align: center; margin-top: 20px;">
                <button onclick="window.print();" style="padding: 10px 20px; background: #003b73; color: white; border: none; border-radius: 5px; cursor: pointer;">IMPRIMIR / GUARDAR PDF</button>
            </div>git st
        </body>
        </html>
    `;
    
    const ventanaImpresion = window.open('', '_blank');
    ventanaImpresion.document.write(contenidoImpresion);
    ventanaImpresion.document.close();
}

function generarFilasTablaImpresion(tablaData) {
    let filas = '';
    const fechaBase = new Date();
    
    tablaData.forEach((fila, index) => {
        const fechaPago = new Date(fechaBase);
        fechaPago.setMonth(fechaBase.getMonth() + (index + 1));
        filas += `
            <tr>
                <td>${fila.periodo}</td>
                <td>${formatDate(fechaPago)}</td>
                <td>$${formatearMoneda(fila.saldoInsoluto)}</td>
                <td>$${formatearMoneda(fila.amortizacion)}</td>
                <td>$${formatearMoneda(fila.interes)}</td>
                <td>$${formatearMoneda(fila.iva)}</td>
                <td><strong>$${formatearMoneda(fila.pagoTotal)}</strong></td>
            </tr>
        `;
    });
    
    return filas;
}

function formatearMoneda(valor) {
    return valor.toLocaleString('es-MX', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function formatDate(date) {
    if (!date) return 'N/A';
    return date.toLocaleDateString('es-MX', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
}

function mostrarAlerta(mensaje, tipo = 'error') {
    // Crear alerta temporal
    const alerta = document.createElement('div');
    alerta.textContent = mensaje;
    alerta.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${tipo === 'error' ? '#c62828' : '#2e7d32'};
        color: white;
        padding: 14px 24px;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 500;
        z-index: 10000;
        box-shadow: 0 4px 12px rgba(0,0,0,0.2);
        animation: slideIn 0.3s ease;
        max-width: 350px;
    `;
    
    // Agregar animación
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from {
                transform: translateX(100%);
                opacity: 0;
            }
            to {
                transform: translateX(0);
                opacity: 1;
            }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(alerta);
    
    setTimeout(() => {
        alerta.style.opacity = '0';
        alerta.style.transition = 'opacity 0.3s';
        setTimeout(() => alerta.remove(), 300);
    }, 3000);
}

function escapeHTML(str) {
    if (!str) return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}