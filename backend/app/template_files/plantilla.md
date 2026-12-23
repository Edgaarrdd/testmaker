# Plantilla de preguntas TestMaker (Markdown / TXT)
#
# Reglas:
# - Cada pregunta empieza con una línea que comienza con "## ".
# - Alternativas: "- [ ]" incorrecta, "- [x]" correcta (varias [x] = selección múltiple).
# - Preguntas Sí/No: cada alternativa es una afirmación que empieza con "- [Sí]" o "- [No]".
#   Debajo puedes agregar una línea "> motivo" que se muestra al corregir.
# - Claves opcionales: Tema, Tipo (single, multiple, vf, si_no), Idioma, Dificultad (1-5),
#   Referencia, Explicación (puede ocupar varias líneas).
# - El texto antes de las alternativas es el enunciado (puede tener varias líneas).
# - "Tema" debe coincidir con un tópico del examen (no importan mayúsculas ni tildes).
# - Las líneas que empiezan con "# " (un solo #) son comentarios y se ignoran en cualquier parte.

## Pregunta 1
Tema: Describe cloud service types
Idioma: es
¿Qué modelo de servicio deja al proveedor a cargo del sistema operativo y del runtime, mientras el cliente administra su aplicación y sus datos?
- [ ] IaaS
- [x] PaaS
- [ ] SaaS
Explicación: En PaaS el proveedor administra la infraestructura, el sistema operativo y el runtime; el cliente se ocupa de la aplicación y los datos.
Referencia: https://learn.microsoft.com/training/modules/describe-cloud-service-types/

## Pregunta 2
Tema: Describe cloud computing
Tipo: multiple
¿Cuáles de los siguientes son modelos de nube? (Elige dos)
- [x] Nube híbrida
- [ ] Nube serverless
- [x] Nube privada
- [ ] Nube elástica
Explicación: Los modelos de nube son pública, privada e híbrida (además de multinube).

## Pregunta 3
Tema: Describe cloud computing
Tipo: vf
En el modelo de responsabilidad compartida, el cliente siempre es responsable de sus datos.
- [x] Verdadero
- [ ] Falso
Explicación: Independientemente del modelo (IaaS, PaaS o SaaS), la información y los datos siempre son responsabilidad del cliente.

## Pregunta 4
Tema: Describe cloud computing
Tipo: si_no
Para cada afirmación, selecciona Sí si es verdadera o No si es falsa.
- [Sí] En la nube pública pagas según lo que consumes.
  > El modelo de consumo cobra solo por los recursos que usas.
- [No] La nube privada siempre está alojada en tu propio centro de datos.
  > También puede alojarla un tercero, si es de uso exclusivo de tu organización.
- [Sí] Una nube híbrida combina nube pública y privada.
  > Permite compartir datos y aplicaciones entre ambos entornos.
