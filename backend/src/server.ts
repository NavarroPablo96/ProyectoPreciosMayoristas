
import express from "express";
import multer from "multer";
import path from "path";
import cors from "cors";


import {
    conectarDB,
    obtenerProductos,
    crearProducto,
    obtenerProductoPorCodigo,
    actualizarProducto,
    obtenerSucursales,
    crearSucursal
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

// Middleware// Middleware
app.use(cors({
    origin: [
        "http://localhost:8081",
        "http://127.0.0.1:8081"
    ]
}));

app.use(express.json());

app.use(
    "/uploads",
    express.static(path.join(__dirname, "../uploads"))
);

// Obtener todos los productos
app.get("/productos", async (req, res) => {
    try {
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
app.post("/productos", async (req, res) => {
    try {
        const { id_producto, descripcion } = req.body;

        if (!id_producto || !descripcion) {
            res.status(400).json({
                mensaje: "El código y la descripción son obligatorios"
            });
            return;
        }

        const resultado = await crearProducto(id_producto, descripcion);

        res.status(201).json(resultado);
    } catch (error) {
        console.error("Error al crear producto:", error);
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