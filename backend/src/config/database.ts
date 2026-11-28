import sql from "mssql";

const config: sql.config = {
    user: "sa",
    password: "Pablo171045",
    server: "localhost",
    database: "ComparadorMayoristas",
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
