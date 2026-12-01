import sql from "mssql";
import dotenv from "dotenv";

dotenv.config();

const config: sql.config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER || "localhost",
    database: process.env.DB_DATABASE,
    options: {
        encrypt: true,
        trustServerCertificate: true
    }
};
export async function conectarDB() {
    try {
        await sql.connect(config);
        console.log("Conexión a SQL Server exitosa");
    } catch (error) {
        console.error("Error al conectar con SQL Server:", error);
    }
}

export async function obtenerProductos() {
    try {
        const resultado = await sql.query("SELECT * FROM PRODUCTO");

        return resultado.recordset;

    } catch (error) {
        console.error("Error al consultar productos:", error);
        throw error;
    }
}

export async function crearProducto(
    id_producto: string,
    descripcion: string
) {
    try {
        await sql.query`
            INSERT INTO PRODUCTO (id_producto, descripcion)
            VALUES (${id_producto}, ${descripcion})
        `;

        return { mensaje: "Producto creado correctamente" };

    } catch (error) {
        console.error("Error al crear producto:", error);
        throw error;
    }
}

export async function obtenerProductoPorCodigo(codigo: string) {
    try {
        const resultado = await sql.query`
            SELECT *
            FROM PRODUCTO
            WHERE id_producto = ${codigo}
        `;

        return resultado.recordset[0] || null;

    } catch (error) {
        console.error("Error al buscar producto:", error);
        throw error;
    }
}


export async function actualizarProducto(
    codigo: string,
    descripcion: string,
    url_imagen?: string
) {
    try {
        let resultado;

        if (url_imagen) {
            resultado = await sql.query`
                UPDATE PRODUCTO
                SET
                    descripcion = ${descripcion},
                    url_imagen = ${url_imagen}
                WHERE id_producto = ${codigo}
            `;
        } else {
            resultado = await sql.query`
                UPDATE PRODUCTO
                SET descripcion = ${descripcion}
                WHERE id_producto = ${codigo}
            `;
        }

        if (resultado.rowsAffected[0] === 0) {
            throw new Error("Producto no encontrado");
        }

        return {
            mensaje: "Producto actualizado correctamente"
        };

    } catch (error) {
        console.error("Error al actualizar producto:", error);
        throw error;
    }
}


// OBTENER TODAS LAS SUCURSALES
export async function obtenerSucursales() {
    try {
        const resultado = await sql.query(`
            SELECT *
            FROM SUCURSAL
            ORDER BY nombre
        `);

        return resultado.recordset;

    } catch (error) {
        console.error("Error al consultar sucursales:", error);
        throw error;
    }
}


// CREAR UNA NUEVA SUCURSAL
export async function crearSucursal(
    nombre: string,
    domicilio: string,
    telefono: string,
    horario: string,
    latitud?: number,
    longitud?: number
) {
    try {
        const resultado = await sql.query`
            INSERT INTO SUCURSAL (
                nombre,
                domicilio,
                telefono,
                horario,
                latitud,
                longitud
            )
            VALUES (
                ${nombre},
                ${domicilio},
                ${telefono},
                ${horario},
                ${latitud ?? null},
                ${longitud ?? null}
            );

            SELECT SCOPE_IDENTITY() AS id_sucursal;
        `;

        return {
            mensaje: "Sucursal creada correctamente",
            id_sucursal: resultado.recordset[0].id_sucursal
        };

    } catch (error) {
        console.error("Error al crear sucursal:", error);

        const errorSQL = error as {
            number?: number;
            message?: string;
        };

        if (errorSQL.number === 2627 || errorSQL.number === 2601) {
            if (errorSQL.message?.includes("UQ_SUCURSAL_NOMBRE")) {
                throw new Error("Ya existe una sucursal con ese nombre.");
            }

            if (errorSQL.message?.includes("UQ_SUCURSAL_DOMICILIO")) {
                throw new Error("Ya existe una sucursal en ese domicilio.");
            }

            throw new Error("Ya existe una sucursal con esos datos.");
        }

        throw error;
    }
}
