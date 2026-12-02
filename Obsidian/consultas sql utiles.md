
SELECT *
FROM PROMOCION

--DELETE FROM SUCURSAL
--WHERE id_sucursal>0;
--WHERE id_producto = '75830274';


---
USE ComparadorMayoristas;
GO

-- 1. Verificar el registro antes de borrar
SELECT *
FROM PRODUCTO
WHERE id_producto = '75830274';

-- 2. Eliminar el producto de prueba
--DELETE FROM PRODUCTO
--WHERE id_producto = '75830274';

SELECT TOP 30
    id_producto,
    descripcion,
    url_imagen
FROM PRODUCTO
WHERE descripcion LIKE '%GUAYM%'
   OR id_producto LIKE '%GUAYM%'
ORDER BY descripcion;


---
# bloc de notas tenia esto:
77980274	GUAYMALLEN TRIPLE DDL 70G	/uploads/1796139720962-207605182.png


EDITAR PRODUCTO SIGUE AZUL
http://localhost:8081/edit-product?codigo=77980274


