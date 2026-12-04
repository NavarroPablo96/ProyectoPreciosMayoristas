import express from "express";
import multer from "multer";
import path from "path";
import cors from "cors";

import {
    conectarDB,
    obtenerProductos,
    buscarProductos,
    crearProducto,
    obtenerProductoPorCodigo,
    actualizarProducto,
    eliminarProducto,
    obtenerSucursales,
    crearSucursal,
    crearPromocion,
    obtenerPromocionesPorProducto,
    obtenerListadoPrecios
} from "./config/database";


const app = express();
const PORT = 3000;

// Configuración de almacenamiento de imágenes
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "../uploads"));
    },
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname);
        const nombre = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
        cb(null, nombre);
    }
});

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Solo se permiten imágenes"));
        }
    }
});

// Middleware
app.use(cors({
    origin: (origin, callback) => {
        const permitidos = [
            "http://localhost:8081",
            "http://127.0.0.1:8081"
        ];
        if (
            !origin ||
            permitidos.includes(origin) ||
            /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/i.test(origin)
        ) {
            callback(null, true);
        } else {
            callback(new Error("Origen no permitido por CORS"));
        }
    }
}));



app.use(express.json());

app.use(
    "/uploads",
    express.static(path.join(__dirname, "../uploads"))
);

// Obtener todos los productos
// Obtener todos los productos o buscar por descripción / código
app.get("/productos", async (req, res) => {
    try {
        const q = typeof req.query.q === "string" ? req.query.q.trim() : "";

        if (q) {
            const resultados = await buscarProductos(q);
            res.json(resultados);
            return;
        }

        const productos = await obtenerProductos();
        res.json(productos);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al obtener productos"
        });
    }
});

// Obtener producto por código
app.get("/productos/:codigo", async (req, res) => {
    try {
        const producto = await obtenerProductoPorCodigo(req.params.codigo);

        if (!producto) {
            res.status(404).json({
                mensaje: "Producto no encontrado"
            });
            return;
        }

        res.json(producto);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: "Error al buscar el producto"
        });
    }
});

// Crear producto nuevo
// Crear producto nuevo
app.post("/productos", upload.single("imagen"), async (req, res) => {
    try {
        const { id_producto, descripcion } = req.body;

        if (!id_producto || !descripcion || !String(descripcion).trim()) {
            res.status(400).json({
                mensaje: "El código y la descripción son obligatorios"
            });
            return;
        }

        const url_imagen = req.file
            ? `/uploads/${req.file.filename}`
            : undefined;

        const resultado = await crearProducto(
            String(id_producto).trim(),
            String(descripcion).trim(),
            url_imagen
        );

        res.status(201).json(resultado);
    } catch (error) {
        console.error("Error al crear producto:", error);

        const mensaje = error instanceof Error
            ? error.message
            : "Error al crear el producto";

        if (mensaje === "Ya existe un producto con ese código de barras.") {
            res.status(409).json({ mensaje });
            return;
        }

        res.status(500).json({
            mensaje: "Error al crear el producto"
        });
    }
});

// Actualizar producto existente
app.put("/productos/:codigo", upload.single("imagen"), async (req, res) => {
    try {
        const codigo = String(req.params.codigo);
        const { descripcion } = req.body;

        if (!descripcion || !descripcion.trim()) {
            res.status(400).json({
                mensaje: "La descripción es obligatoria"
            });
            return;
        }

        const producto = await obtenerProductoPorCodigo(codigo);

        if (!producto) {
            res.status(404).json({
                mensaje: "Producto no encontrado"
            });
            return;
        }

        const url_imagen = req.file
            ? `/uploads/${req.file.filename}`
            : undefined;

        const resultado = await actualizarProducto(
            codigo,
            descripcion,
            url_imagen
        );

        res.json(resultado);

    } catch (error) {
        console.error("Error al actualizar producto:", error);

        res.status(500).json({
            mensaje: "Error al actualizar el producto"
        });
    }
});

// Inicio
app.get("/", (req, res) => {
    res.send("API de Comparador de Mayoristas funcionando correctamente");
});

app.listen(PORT, async () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
    await conectarDB();
});


// Obtener todas las sucursales
app.get("/sucursales", async (req, res) => {
    try {
        const sucursales = await obtenerSucursales();
        res.json(sucursales);
    } catch (error) {
        console.error("Error al obtener sucursales:", error);
        res.status(500).json({
            mensaje: "Error al obtener sucursales"
        });
    }
});

// Crear una nueva sucursal
app.post("/sucursales", async (req, res) => {
    try {
        const {
            nombre,
            domicilio,
            telefono,
            horario,
            latitud,
            longitud
        } = req.body;

        if (!nombre?.trim() || !domicilio?.trim()) {
            res.status(400).json({
                mensaje: "El nombre y el domicilio son obligatorios"
            });
            return;
        }

        const resultado = await crearSucursal(
            nombre.trim(),
            domicilio.trim(),
            telefono || "",
            horario || "",
            latitud,
            longitud
        );

        res.status(201).json(resultado);

    } catch (error) {
        console.error("Error al crear sucursal:", error);

        const mensaje = error instanceof Error
            ? error.message
            : "Error al crear la sucursal";

        if (
            mensaje === "Ya existe una sucursal con ese nombre." ||
            mensaje === "Ya existe una sucursal en ese domicilio." ||
            mensaje === "Ya existe una sucursal con esos datos."
        ) {
            res.status(409).json({ mensaje });
            return;
        }

        res.status(500).json({
            mensaje: "Error al crear la sucursal"
        });
    }
    
});


// Eliminar producto existente (protegido por contraseña)
app.delete("/productos/:codigo", async (req, res) => {
    try {
        const claveEsperada = process.env.ADMIN_DELETE_PASSWORD;
        const claveEnviada =
            (typeof req.body?.contrasena === "string" && req.body.contrasena) ||
            (typeof req.body?.password === "string" && req.body.password) ||
            (typeof req.headers["x-admin-password"] === "string" &&
                req.headers["x-admin-password"]) ||
            "";

        if (!claveEsperada) {
            res.status(500).json({
                mensaje: "No está configurada la contraseña de eliminación en el servidor."
            });
            return;
        }

        if (!claveEnviada || claveEnviada !== claveEsperada) {
            res.status(401).json({
                mensaje: "Contraseña incorrecta. No se eliminó el producto."
            });
            return;
        }

        const codigo = String(req.params.codigo);
        const resultado = await eliminarProducto(codigo);
        res.json(resultado);
    } catch (error) {
        console.error("Error al eliminar producto:", error);

        const mensaje =
            error instanceof Error
                ? error.message
                : "Error al eliminar el producto";

        if (mensaje === "Producto no encontrado") {
            res.status(404).json({ mensaje });
            return;
        }

        if (
            mensaje ===
            "No se puede eliminar el producto porque tiene precios o registros asociados."
        ) {
            res.status(409).json({ mensaje });
            return;
        }

        res.status(500).json({
            mensaje: "Error al eliminar el producto"
        });
    }
});

// Registrar precio / promoción para un producto en una sucursal
app.post("/promociones", async (req, res) => {
    try {
        const idSucursalNum = Number(req.body?.id_sucursal);
        const idProductoStr =
            typeof req.body?.id_producto === "string"
                ? req.body.id_producto.trim()
                : "";
        const cantidadNum = Number(req.body?.cantidad);
        const precioTotalNum = Number(req.body?.precio_total);

        if (
            !Number.isInteger(idSucursalNum) ||
            idSucursalNum <= 0 ||
            !idProductoStr ||
            !Number.isFinite(cantidadNum) ||
            cantidadNum <= 0 ||
            !Number.isFinite(precioTotalNum) ||
            precioTotalNum < 0
        ) {
            res.status(400).json({
                mensaje:
                    "Datos inválidos. Verificá sucursal, producto, cantidad y precio total."
            });
            return;
        }

        const resultado = await crearPromocion(
            idSucursalNum,
            idProductoStr,
            cantidadNum,
            precioTotalNum
        );

        res.status(201).json(resultado);
    } catch (error) {
        console.error("Error al guardar promoción:", error);

        const mensaje =
            error instanceof Error
                ? error.message
                : "Error al guardar el precio";

        if (mensaje === "La sucursal o el producto no existen en la base de datos.") {
            res.status(404).json({ mensaje });
            return;
        }

        res.status(500).json({
            mensaje: "Error al guardar el precio"
        });
    }
});



// Obtener mejores precios de un producto
app.get("/productos/:codigo/promociones", async (req, res) => {
    try {
        const codigo = String(req.params.codigo);

        const promociones = await obtenerPromocionesPorProducto(codigo);

        res.json(promociones);

    } catch (error) {
        console.error("Error al obtener mejores precios:", error);

        res.status(500).json({
            mensaje: "Error al obtener los mejores precios"
        });
    }
});



// =============================================
// LISTADO COMPARATIVO DE PRECIOS
// =============================================

app.get("/listado-precios", async (req, res) => {
    try {
        const paginaParam = req.query.pagina ?? req.query.page;
        const limiteParam = req.query.limite ?? req.query.limit;
        const terminoParam = req.query.termino ?? req.query.q ?? req.query.search;

        const pagina =
            typeof paginaParam === "string" && paginaParam.trim() !== ""
                ? Number(paginaParam)
                : 1;

        const limiteRaw =
            typeof limiteParam === "string" && limiteParam.trim() !== ""
                ? Number(limiteParam)
                : 50;

        const limite = Number.isFinite(limiteRaw) && limiteRaw > 0
            ? Math.min(50, Math.floor(limiteRaw))
            : 50;

        const termino =
            typeof terminoParam === "string" ? terminoParam.trim() : "";

        const listado = await obtenerListadoPrecios({
            pagina: Number.isFinite(pagina) && pagina > 0 ? Math.floor(pagina) : 1,
            limite,
            termino,
        });

        res.json(listado);
    } catch (error) {
        console.error("Error al obtener listado de precios:", error);

        res.status(500).json({
            mensaje: "Error al obtener el listado comparativo de precios"
        });
    }
});