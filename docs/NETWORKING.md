# Networking
Colyseus 0.17, WebSockets; sala foundations, 12 plazas objetivo. Paso fijo 60 Hz y parches 20 Hz. Cliente 30 entradas/s, secuencia creciente, límite por ventana 60 mensajes/s, payload máximo 4096 bytes. Entrada caduca tras 300 ms. Movimiento diagonal normalizado. Salto se consume una vez por tick. El servidor asigna posiciones y borra sesión al salir.
Cliente interpola visualmente posiciones, sin predicción ni reconciliación todavía. No hay compensación de latencia ni reconexión. Pruebas SDK y navegador pendientes.
