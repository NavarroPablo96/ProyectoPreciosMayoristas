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
    descripcion: string,
    url_imagen?: string
) {
    try {
        await sql.query`
            INSERT INTO PRODUCTO (id_producto, descripcion, url_imagen)
            VALUES (${id_producto}, ${descripcion}, ${url_imagen ?? null})
        `;

        return { mensaje: "Producto creado correctamente" };

    } catch (error) {
        console.error("Error al crear producto:", error);

        const errorSQL = error as {
            number?: number;
            message?: string;
        };

        if (errorSQL.number === 2627 || errorSQL.number === 2601) {
            throw new Error("Ya existe un producto con ese código de barras.");
        }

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


// CONSULTA PRODUCTOS busca por termino string
export async function buscarProductos(termino: string) {
    try {
        const patron = `%${termino.trim()}%`;
        const resultado = await sql.query`
            SELECT TOP 30
                id_producto,
                descripcion,
                url_imagen
            FROM PRODUCTO
            WHERE descripcion LIKE ${patron}
               OR id_producto LIKE ${patron}
            ORDER BY descripcion
        `;

        return resultado.recordset;
    } catch (error) {
        console.error("Error al buscar productos:", error);
        throw error;
    }
}

export async function eliminarProducto(codigo: string) {
    try {
        const resultado = await sql.query`
            DELETE FROM PRODUCTO
            WHERE id_producto = ${codigo}
        `;

        if (resultado.rowsAffected[0] === 0) {
            throw new Error("Producto no encontrado");
        }

        return {
            mensaje: "Producto eliminado correctamente"
        };
    } catch (error) {
        console.error("Error al eliminar producto:", error);

        const errorSQL = error as {
            number?: number;
            message?: string;
        };

        if (errorSQL.number === 547) {
            throw new Error(
                "No se puede eliminar el producto porque tiene precios o registros asociados."
            );
        }

        throw error;
    }
}

export async function crearPromocion(
    id_sucursal: number,
    id_producto: string,
    cantidad: number,
    precio_total: number
) {
    const pool = await sql.connect(config);
    const transaction = new sql.Transaction(pool);

    try {
        await transaction.begin();

        // 1. Asegurar relación N:M en VENDE
        const reqVende = new sql.Request(transaction);
        reqVende.input("id_sucursal", sql.Int, id_sucursal);
        reqVende.input("id_producto", sql.VarChar(20), id_producto);

        await reqVende.query(`
            IF NOT EXISTS (
                SELECT 1
                FROM VENDE
                WHERE id_sucursal = @id_sucursal
                  AND id_producto = @id_producto
            )
            BEGIN
                INSERT INTO VENDE (id_sucursal, id_producto)
                VALUES (@id_sucursal, @id_producto);
            END
        `);

        // 2. Calcular siguiente nro_promocion y registrar en PROMOCION
        const reqPromo = new sql.Request(transaction);
        reqPromo.input("id_sucursal", sql.Int, id_sucursal);
        reqPromo.input("id_producto", sql.VarChar(20), id_producto);
        reqPromo.input("cantidad", sql.Decimal(10, 3), cantidad);
        reqPromo.input("precio_total", sql.Decimal(12, 2), precio_total);

        const resultado = await reqPromo.query(`
            DECLARE @siguiente_nro INT;

            SELECT @siguiente_nro = ISNULL(MAX(nro_promocion), 0) + 1
            FROM PROMOCION WITH (UPDLOCK, HOLDLOCK)
            WHERE id_sucursal = @id_sucursal
              AND id_producto = @id_producto;

            INSERT INTO PROMOCION (
                id_sucursal,
                id_producto,
                nro_promocion,
                cantidad,
                precio_total
            )
            VALUES (
                @id_sucursal,
                @id_producto,
                @siguiente_nro,
                @cantidad,
                @precio_total
            );

            SELECT
                id_sucursal,
                id_producto,
                nro_promocion,
                cantidad,
                precio_total,
                precio_unitario,
                fecha_alta
            FROM PROMOCION
            WHERE id_sucursal = @id_sucursal
              AND id_producto = @id_producto
              AND nro_promocion = @siguiente_nro;
        `);

        await transaction.commit();

        return {
            mensaje: "Precio guardado correctamente",
            promocion: resultado.recordset[0]
        };
    } catch (error) {
        try {
            await transaction.rollback();
        } catch {
            // Ignorar error de rollback si ya falló la transacción
        }

        console.error("Error al crear promoción:", error);

        const errorSQL = error as { number?: number };
        if (errorSQL.number === 547) {
            throw new Error(
                "La sucursal o el producto no existen en la base de datos."
            );
        }

        throw error;
    }
}



export async function obtenerPromocionesPorProducto(codigo: string) {
    try {
        const resultado = await sql.query`
            SELECT
                P.id_sucursal,
                S.nombre AS nombre_sucursal,
                S.domicilio,
                P.id_producto,
                P.nro_promocion,
                P.cantidad,
                P.precio_total,
                P.precio_unitario,
                P.fecha_alta
            FROM PROMOCION P
            INNER JOIN SUCURSAL S
                ON P.id_sucursal = S.id_sucursal
            WHERE P.id_producto = ${codigo}
            ORDER BY
                P.precio_unitario ASC,
                P.fecha_alta DESC
        `;

        return resultado.recordset;

    } catch (error) {
        console.error("Error al consultar promociones:", error);
        throw error;
    }
}




// =============================================
// OBTENER LISTADO COMPARATIVO DE PRECIOS (PAGINADO)
// =============================================

export interface OpcionesListadoPrecios {
    pagina?: number;
    limite?: number;
    termino?: string;
}

export async function obtenerListadoPrecios(
    opciones: OpcionesListadoPrecios = {}
) {
    try {
        const paginaSegura = Math.max(1, Number(opciones.pagina) || 1);
        const limiteRaw = Number(opciones.limite) || 50;
        const limiteSeguro = Math.min(50, Math.max(1, limiteRaw));
        const offset = (paginaSegura - 1) * limiteSeguro;
        const terminoLimpio = (opciones.termino || "").trim();

        // 1. Obtener todas las sucursales
        const resultadoSucursales = await sql.query(`
            SELECT
                id_sucursal,
                nombre
            FROM SUCURSAL
            ORDER BY
                CASE
                    WHEN LOWER(LTRIM(RTRIM(nombre))) = 'micursal'
                    THEN 0
                    ELSE 1
                END,
                nombre
        `);

        // 2. Obtener el precio vigente por sucursal y el mejor precio global
        //    (sobre TODAS las sucursales, antes de filtrar o paginar)
        const resultadoVigentes = await sql.query(`
            WITH PromocionesOrdenadas AS (
                SELECT
                    P.id_producto,
                    PR.descripcion,
                    P.id_sucursal,
                    S.nombre AS nombre_sucursal,
                    P.precio_unitario,
                    P.fecha_alta,
                    P.nro_promocion,
                    ROW_NUMBER() OVER (
                        PARTITION BY
                            P.id_producto,
                            P.id_sucursal
                        ORDER BY
                            P.fecha_alta DESC,
                            P.nro_promocion DESC
                    ) AS numero_fila
                FROM PROMOCION P
                INNER JOIN PRODUCTO PR
                    ON P.id_producto = PR.id_producto
                INNER JOIN SUCURSAL S
                    ON P.id_sucursal = S.id_sucursal
            ),
            PreciosActuales AS (
                SELECT
                    id_producto,
                    descripcion,
                    id_sucursal,
                    nombre_sucursal,
                    precio_unitario,
                    MIN(precio_unitario) OVER (
                        PARTITION BY id_producto
                    ) AS mejor_precio
                FROM PromocionesOrdenadas
                WHERE numero_fila = 1
            )
            SELECT
                id_producto,
                descripcion,
                id_sucursal,
                nombre_sucursal,
                precio_unitario,
                mejor_precio
            FROM PreciosActuales
            ORDER BY descripcion ASC, id_producto ASC, id_sucursal ASC;
        `);

        // 3. Agrupar por producto manteniendo el mejor precio global
        const productosMap = new Map<
            string,
            {
                id_producto: string;
                descripcion: string;
                mejor_precio: number;
                precios: Record<string, number>;
            }
        >();

        for (const fila of resultadoVigentes.recordset) {
            if (!productosMap.has(fila.id_producto)) {
                productosMap.set(fila.id_producto, {
                    id_producto: fila.id_producto,
                    descripcion: fila.descripcion,
                    mejor_precio: Number(fila.mejor_precio),
                    precios: {},
                });
            }

            const producto = productosMap.get(fila.id_producto)!;
            producto.precios[String(fila.id_sucursal)] = Number(
                fila.precio_unitario
            );
        }

        let listaProductos = Array.from(productosMap.values());

        // 4. Filtrar por descripción o código de barras si se envía término
        if (terminoLimpio.length > 0) {
            const terminoLower = terminoLimpio.toLowerCase();
            listaProductos = listaProductos.filter(
                (prod) =>
                    (prod.descripcion || "").toLowerCase().includes(terminoLower) ||
                    String(prod.id_producto || "")
                        .toLowerCase()
                        .includes(terminoLower)
            );
        }

        // 5. Aplicar paginación (máximo 50 por página)
        const totalProductos = listaProductos.length;
        const totalPaginas = Math.max(1, Math.ceil(totalProductos / limiteSeguro));
        const paginaAjustada = Math.min(paginaSegura, totalPaginas);
        const offsetAjustado = (paginaAjustada - 1) * limiteSeguro;
        const productosPaginados = listaProductos.slice(
            offsetAjustado,
            offsetAjustado + limiteSeguro
        );

        return {
            sucursales: resultadoSucursales.recordset,
            productos: productosPaginados,
            paginacion: {
                totalProductos,
                paginaActual: paginaAjustada,
                limite: limiteSeguro,
                totalPaginas,
                hayMas: paginaAjustada < totalPaginas,
                offset: offsetAjustado,
            },
        };
    } catch (error) {
        console.error("Error al obtener listado de precios:", error);
        throw error;
    }
}