import pandas as pd


def generar_biodata():
    # 1. Cargar los archivos CSV y Excel
    df_huellas = pd.read_excel("/Users/jose/Downloads/datos de huellas.xlsx")
    df_id = pd.read_csv("/Users/jose/Downloads/idrequerido.csv")

    # 2. Crear un diccionario para mapear 'emp_code' al 'id' requerido
    df_id["emp_code"] = df_id["emp_code"].astype(str)
    mapa_ids = dict(zip(df_id["emp_code"], df_id["id"]))

    # 3. Definir el mapeo original de columnas
    dedos_map = {
        "HuellaIzqMenique": 0,
        "HuellaIzqAnular": 1,
        "HuellaIzqCordial": 2,
        "HuellaIzqIndice": 3,
        "HuellaIzqPulgar": 4,
        "HuellaDerPulgar": 5,
        "HuellaDerIndice": 6,
        "HuellaDerCordial": 7,
        "HuellaDerAnular": 8,
        "HuellaDerMenique": 9,
    }

    nuevos_registros = []
    bio_id_counter = 1

    # NUEVA MAGIA: Diccionario para llevar el control de qué dedos tiene ocupados cada empleado
    dedos_usados_por_empleado = {}

    # 4. Iterar sobre las filas del archivo de huellas
    for index, row in df_huellas.iterrows():
        emp_code = str(row["idEmpleadoRegistrado"])
        employee_id = mapa_ids.get(emp_code)

        if pd.isna(employee_id) or not employee_id:
            continue

        # Si el empleado es nuevo en el ciclo, le creamos su lista de dedos ocupados
        if employee_id not in dedos_usados_por_empleado:
            dedos_usados_por_empleado[employee_id] = set()

        # 5. Extraer cada huella
        for col_name, bio_index in dedos_map.items():
            huella = row[col_name]

            if pd.notna(huella) and str(huella).strip() != "":

                nuevo_bio_index = bio_index

                # Si el dedo original ya está ocupado, buscamos uno libre (del 0 al 9)
                if nuevo_bio_index in dedos_usados_por_empleado[employee_id]:
                    dedo_libre_encontrado = False
                    for i in range(10):
                        if i not in dedos_usados_por_empleado[employee_id]:
                            nuevo_bio_index = i
                            dedo_libre_encontrado = True
                            break

                    # Si por alguna razón rarísima ya tiene los 10 dedos registrados, lo ignoramos
                    if not dedo_libre_encontrado:
                        continue

                # Marcamos el número de dedo final como ocupado para este empleado
                dedos_usados_por_empleado[employee_id].add(nuevo_bio_index)

                registro = {
                    "id": bio_id_counter,
                    "create_time": "",
                    "create_user": "",
                    "change_time": "",
                    "change_user": "",
                    "status": 0,
                    "bio_tmp": huella,
                    "bio_no": nuevo_bio_index,  # Usamos el nuevo número
                    "bio_index": nuevo_bio_index,  # Usamos el nuevo número
                    "bio_type": 1,
                    "major_ver": row.get("ZKFPVersion", 10),
                    "minor_ver": 0,
                    "bio_format": 0,
                    "valid": 1,
                    "duress": 0,
                    "update_time": "",
                    "sn": "",
                    "employee_id": employee_id,
                }
                nuevos_registros.append(registro)
                bio_id_counter += 1

    # 6. Crear el DataFrame final
    columnas_biodata = [
        "id",
        "create_time",
        "create_user",
        "change_time",
        "change_user",
        "status",
        "bio_tmp",
        "bio_no",
        "bio_index",
        "bio_type",
        "major_ver",
        "minor_ver",
        "bio_format",
        "valid",
        "duress",
        "update_time",
        "sn",
        "employee_id",
    ]

    df_biodata = pd.DataFrame(nuevos_registros, columns=columnas_biodata)

    # 7. Exportar el resultado
    ruta_salida = "/Users/jose/Downloads/biodataa_final.csv"
    df_biodata.to_csv(ruta_salida, index=False)
    print(f"¡Listo! Archivo reasignando dedos repetidos generado en: {ruta_salida}")


if __name__ == "__main__":
    generar_biodata()
