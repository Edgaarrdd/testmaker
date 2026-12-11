# Preguntas de muestra AZ-900 (escritas para probar TestMaker, no son del examen real)

## 1
Tema: Describe cloud computing
¿Qué describe mejor el modelo basado en el consumo?
- [ ] Se paga una tarifa fija anual por toda la capacidad reservada.
- [x] Se paga solo por los recursos que se usan, sin costos iniciales de hardware.
- [ ] Se compra el hardware y se amortiza en tres años.
- [ ] Se paga por cada usuario registrado en Microsoft Entra ID.
Explicación: En el modelo de consumo no hay gasto inicial (CapEx); se paga por lo que se usa (OpEx).

## 2
Tema: Describe cloud computing
Tipo: vf
En la computación serverless, el cliente no administra los servidores sobre los que se ejecuta su código.
- [x] Verdadero
- [ ] Falso
Explicación: En serverless (por ejemplo Azure Functions) el proveedor aprovisiona y escala la infraestructura; el cliente solo entrega el código.

## 3
Tema: Describe the benefits of using cloud services
Una tienda online necesita agregar recursos automáticamente durante el Cyber y quitarlos al terminar. ¿Qué beneficio de la nube describe esto?
- [ ] Alta disponibilidad
- [x] Elasticidad
- [ ] Previsibilidad
- [ ] Gobernanza
Explicación: La elasticidad es la capacidad de agregar o quitar recursos automáticamente según la demanda.

## 4
Tema: Describe cloud service types
¿Qué modelo de servicio corresponde a Microsoft 365?
- [ ] IaaS
- [ ] PaaS
- [x] SaaS
Explicación: Microsoft 365 es software listo para usar que el proveedor administra por completo.

## 5
Tema: Describe the core architectural components of Azure
¿Qué es una zona de disponibilidad?
- [ ] Un par de regiones separadas por al menos 500 km.
- [x] Uno o más datacenters físicamente separados dentro de una región, con energía, refrigeración y red independientes.
- [ ] Un grupo lógico de recursos que comparten el mismo ciclo de vida.
- [ ] Una región aislada para gobiernos.
Explicación: Las zonas de disponibilidad son ubicaciones físicamente separadas dentro de una región de Azure.

## 6
Tema: Describe the core architectural components of Azure
¿Cuál es el orden correcto de la jerarquía, de mayor a menor?
- [x] Grupos de administración → suscripciones → grupos de recursos → recursos
- [ ] Suscripciones → grupos de administración → grupos de recursos → recursos
- [ ] Grupos de recursos → suscripciones → grupos de administración → recursos
- [ ] Grupos de administración → grupos de recursos → suscripciones → recursos

## 7
Tema: Describe Azure compute and networking services
¿Qué servicio ofrece una conexión privada y dedicada entre la red local y Azure que no pasa por internet público?
- [ ] Azure VPN Gateway
- [x] Azure ExpressRoute
- [ ] Azure DNS
- [ ] Emparejamiento de redes virtuales
Explicación: ExpressRoute usa una conexión privada a través de un proveedor de conectividad; VPN Gateway cifra el tráfico pero viaja por internet.

## 8
Tema: Describe Azure storage services
Tipo: multiple
¿Qué herramientas sirven para mover archivos hacia o desde Azure Storage? (Elige dos)
- [x] AzCopy
- [x] Azure Storage Explorer
- [ ] Azure Advisor
- [ ] Azure Policy

## 9
Tema: Describe Azure identity, access, and security
¿Qué servicio permite exigir MFA solo cuando un usuario inicia sesión desde una ubicación desconocida?
- [ ] Azure RBAC
- [x] Acceso condicional de Microsoft Entra
- [ ] Bloqueos de recursos
- [ ] Microsoft Defender for Cloud
Explicación: El Acceso condicional evalúa señales (usuario, ubicación, dispositivo) para decidir si permite, bloquea o exige MFA.

## 10
Tema: Describe features and tools in Azure for governance and compliance
Se necesita impedir que alguien elimine por error un grupo de recursos de producción. ¿Qué conviene usar?
- [ ] Etiquetas
- [x] Un bloqueo de recursos de tipo CanNotDelete (Eliminación no permitida)
- [ ] Azure Advisor
- [ ] La calculadora de precios
Explicación: Los bloqueos de recursos evitan eliminaciones o modificaciones accidentales, incluso para usuarios con permisos.

## 11
Tema: Describe cost management in Azure
¿Para qué sirven principalmente las etiquetas (tags) en Azure?
- [x] Para organizar recursos y agrupar costos por departamento, proyecto o entorno.
- [ ] Para cifrar los datos almacenados.
- [ ] Para restringir qué regiones se pueden usar.
- [ ] Para replicar recursos entre regiones.

## 12
Tema: Describe monitoring tools in Azure
¿Qué servicio entrega recomendaciones personalizadas sobre confiabilidad, seguridad, rendimiento y costos?
- [ ] Azure Service Health
- [ ] Azure Monitor
- [x] Azure Advisor
- [ ] Azure Arc
Explicación: Azure Advisor analiza la configuración y el uso de los recursos y propone mejoras.
