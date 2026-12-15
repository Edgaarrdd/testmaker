# AZ-900: preguntas de refuerzo (2026) — Formato TestMaker
# Continúa la numeración de AZ-900-preguntas-extra.md (desde la Pregunta 103).
# 27 preguntas basadas en Microsoft Learn para las áreas con menos cobertura:
# conceptos de nube, regiones, cómputo y redes, identidad y gobernanza.

# --- Bloque 9: Conceptos de nube ---

## Pregunta 103
Tema: Describe cloud computing
Tipo: multiple
Idioma: es
Según el modelo de responsabilidad compartida, ¿qué tres responsabilidades conserva siempre el cliente, sin importar si usa IaaS, PaaS o SaaS? (Elige tres)
- [x] La información y los datos
- [x] Los dispositivos (móviles y PC)
- [x] Las cuentas y las identidades
- [ ] El sistema operativo
- [ ] Los hosts físicos
Explicación: En cualquier modelo de nube, los datos, los dispositivos y las cuentas e identidades son siempre responsabilidad del cliente. El sistema operativo pasa a Microsoft en PaaS y SaaS, y los hosts físicos son de Microsoft en todos los modelos de nube.
Referencia: https://learn.microsoft.com/azure/security/fundamentals/shared-responsibility

## Pregunta 104
Tema: Describe cloud computing
Tipo: single
Idioma: es
Tienes una máquina virtual de Azure (IaaS). ¿Quién es responsable de aplicar los parches de seguridad de su sistema operativo?
- [x] Tú, el cliente
- [ ] Microsoft
- [ ] Es una responsabilidad compartida en partes iguales
- [ ] El fabricante del hardware del datacenter
Explicación: En IaaS Microsoft administra los hosts, la red y el datacenter físicos, pero el sistema operativo de la VM es responsabilidad del cliente.
Referencia: https://learn.microsoft.com/azure/security/fundamentals/shared-responsibility

## Pregunta 105
Tema: Describe cloud computing
Tipo: vf
Idioma: es
En un servicio PaaS, el cliente es responsable de actualizar el sistema operativo sobre el que corre su aplicación.
- [ ] Verdadero
- [x] Falso
Explicación: En PaaS el sistema operativo es responsabilidad de Microsoft. El cliente sigue a cargo de sus datos, cuentas, dispositivos y parte de la aplicación.
Referencia: https://learn.microsoft.com/azure/security/fundamentals/shared-responsibility

## Pregunta 106
Tema: Describe the benefits of using cloud services
Tipo: single
Idioma: es
Una VM se queda corta de recursos y decides cambiarla a un tamaño con más CPU y RAM. ¿Qué tipo de escalado es?
- [x] Escalado vertical (scale up)
- [ ] Escalado horizontal (scale out)
- [ ] Alta disponibilidad
- [ ] Tolerancia a fallos
Explicación: Escalar verticalmente es dar más capacidad (CPU, RAM) a un mismo recurso. Escalar horizontalmente es agregar más instancias.
Referencia: https://learn.microsoft.com/training/modules/describe-benefits-use-cloud-services/2-high-availability-scalability-cloud

## Pregunta 107
Tema: Describe the benefits of using cloud services
Tipo: single
Idioma: es
Usas escalado automático y balanceo de carga para mantener un rendimiento estable, y herramientas para pronosticar el gasto mensual. ¿De qué beneficio de la nube son ejemplos?
- [ ] Elasticidad
- [x] Previsibilidad
- [ ] Gobernanza
- [ ] Tolerancia a fallos
Explicación: La previsibilidad en la nube abarca el rendimiento (escalado automático, balanceo de carga) y los costos (pronosticar y controlar el gasto).
Referencia: https://learn.microsoft.com/training/modules/describe-benefits-use-cloud-services/3-reliability-predictability-cloud

## Pregunta 108
Tema: Describe the benefits of using cloud services
Tipo: single
Idioma: es
¿Qué beneficio de la nube describe la capacidad de un sistema de recuperarse de fallas y seguir funcionando, apoyado en un diseño distribuido en distintas regiones?
- [ ] Escalabilidad
- [x] Confiabilidad
- [ ] Previsibilidad
- [ ] Manejabilidad
Explicación: La confiabilidad es la capacidad de recuperarse de fallas y seguir funcionando. El diseño descentralizado de la nube permite desplegar recursos en regiones de todo el mundo.
Referencia: https://learn.microsoft.com/training/modules/describe-benefits-use-cloud-services/3-reliability-predictability-cloud

## Pregunta 109
Tema: Describe the benefits of using cloud services
Tipo: single
Idioma: es
Administras tus recursos desde el portal web, la línea de comandos, las API o PowerShell. ¿A qué aspecto de la manejabilidad corresponde?
- [ ] Administración de la nube (management of the cloud)
- [x] Administración en la nube (management in the cloud)
- [ ] Gobernanza de la nube
- [ ] Previsibilidad de costos
Explicación: La administración EN la nube es cómo administras tu entorno (portal, CLI, API, PowerShell). La administración DE la nube es la que hace la plataforma por ti: escalar automáticamente, desplegar desde plantillas, reemplazar recursos con fallas y enviar alertas.
Referencia: https://learn.microsoft.com/training/modules/describe-benefits-use-cloud-services/5-manageability-cloud

## Pregunta 110
Tema: Describe cloud computing
Tipo: single
Idioma: es
Tienes trabajos de procesamiento por lotes que toleran interrupciones y quieres el menor costo de cómputo posible. ¿Qué opción de precios usas?
- [ ] Pago por uso
- [ ] Una reserva de 3 años
- [x] Azure Spot Virtual Machines
- [ ] Una reserva de capacidad a petición
Explicación: Las Spot VMs usan capacidad que Azure no está ocupando, con un gran descuento. A cambio no tienen SLA y Azure puede desalojarlas con 30 segundos de aviso cuando necesita la capacidad.
Referencia: https://learn.microsoft.com/azure/virtual-machines/spot-vms

## Pregunta 111
Tema: Describe cloud computing
Tipo: single
Idioma: es
Una VM de producción funcionará las 24 horas durante los próximos 3 años. ¿Qué opción reduce su costo frente al pago por uso?
- [ ] Azure Spot Virtual Machines
- [x] Instancias reservadas (Azure Reservations) con compromiso de 1 o 3 años
- [ ] Apagar la VM los fines de semana
- [ ] Moverla a otro grupo de recursos
Explicación: Las reservas dan un descuento importante frente al pago por uso a cambio de comprometerse por 1 o 3 años. Spot no sirve para producción porque la VM puede ser desalojada.
Referencia: https://learn.microsoft.com/azure/virtual-machines/capacity-reservation-overview

## Pregunta 112
Tema: Describe cloud computing
Tipo: single
Idioma: es
Una organización debe mantener control total sobre su hardware y sus datos por requisitos regulatorios, y quiere ofrecer autoservicio a sus equipos internos. ¿Qué modelo de nube encaja mejor?
- [ ] Nube pública
- [x] Nube privada
- [ ] Nube híbrida
- [ ] SaaS
Explicación: La nube privada la usa una sola organización y le da control total sobre hardware, seguridad y cumplimiento, a cambio de asumir la compra y mantenimiento del equipo.

# --- Bloque 10: Regiones ---

## Pregunta 113
Tema: Describe the core architectural components of Azure
Tipo: vf
Idioma: es
Las actualizaciones planificadas de Azure se aplican a las dos regiones de un par al mismo tiempo.
- [ ] Verdadero
- [x] Falso
Explicación: Las actualizaciones planificadas se aplican a una región del par a la vez, para reducir el riesgo de que ambas queden afectadas.
Referencia: https://learn.microsoft.com/azure/virtual-machines/regions

## Pregunta 114
Tema: Describe the core architectural components of Azure
Tipo: vf
Idioma: es
Todas las regiones de Azure tienen una región emparejada.
- [ ] Verdadero
- [x] Falso
Explicación: Muchas regiones de Azure no tienen par; en ellas la redundancia se basa principalmente en las zonas de disponibilidad.
Referencia: https://learn.microsoft.com/azure/architecture/aws-professional/regions-zones

## Pregunta 115
Tema: Describe the core architectural components of Azure
Tipo: single
Idioma: es
Una agencia del gobierno de Estados Unidos necesita una instancia de Azure aislada física y lógicamente, operada por personal verificado de EE. UU. ¿Qué usa?
- [ ] Una región emparejada
- [x] Azure Government
- [ ] Una zona de disponibilidad
- [ ] Una suscripción dedicada en la nube pública
Explicación: Azure Government es una región soberana: una instancia aislada de Azure para agencias del gobierno de EE. UU. y sus socios, con certificaciones adicionales como FedRAMP.
Referencia: https://learn.microsoft.com/azure/virtual-machines/regions

## Pregunta 116
Tema: Describe the core architectural components of Azure
Tipo: vf
Idioma: es
Las regiones de Azure en China funcionan mediante una asociación con 21Vianet, y Microsoft no mantiene directamente esos datacenters.
- [x] Verdadero
- [ ] Falso
Explicación: Azure en China es una nube soberana operada por 21Vianet. Las regiones soberanas suelen tener menos servicios disponibles que la nube pública.
Referencia: https://learn.microsoft.com/azure/virtual-machines/regions

# --- Bloque 11: Cómputo y redes ---

## Pregunta 117
Tema: Describe Azure compute and networking services
Tipo: single
Idioma: es
Necesitas ejecutar un contenedor rápidamente en Azure, sin administrar máquinas virtuales ni adoptar un orquestador. ¿Qué servicio usas?
- [x] Azure Container Instances
- [ ] Azure Kubernetes Service
- [ ] Virtual Machine Scale Sets
- [ ] Azure Virtual Desktop
Explicación: Azure Container Instances es la forma más rápida y simple de ejecutar contenedores en Azure, sin administrar VMs.
Referencia: https://learn.microsoft.com/azure/container-instances/container-instances-overview

## Pregunta 118
Tema: Describe Azure compute and networking services
Tipo: single
Idioma: es
Tu aplicación se compone de decenas de microservicios en contenedores que necesitan orquestación, escalado y balanceo de carga. ¿Qué servicio usas?
- [ ] Azure Container Instances
- [x] Azure Kubernetes Service (AKS)
- [ ] Azure Functions
- [ ] Una sola máquina virtual
Explicación: AKS es una plataforma de Kubernetes administrada para orquestar muchos contenedores. Container Instances es un bloque más simple, sin orquestación incluida.
Referencia: https://learn.microsoft.com/azure/aks/compare-container-options-with-aks

## Pregunta 119
Tema: Describe Azure compute and networking services
Tipo: single
Idioma: es
Quieres que un fragmento de código se ejecute solo cuando llega un mensaje a una cola, sin administrar servidores y pagando por las ejecuciones. ¿Qué usas?
- [ ] Una máquina virtual
- [ ] Azure Kubernetes Service
- [x] Azure Functions
- [ ] Azure Virtual Desktop
Explicación: Azure Functions es un servicio serverless orientado a eventos: el código se ejecuta en respuesta a un desencadenador (una cola, un HTTP, un temporizador).
Referencia: https://learn.microsoft.com/azure/container-apps/compare-options

## Pregunta 120
Tema: Describe Azure compute and networking services
Tipo: single
Idioma: es
Debes entregar escritorios Windows 11 a empleados remotos desde la nube, con varios usuarios compartiendo la misma VM para ahorrar costos. ¿Qué servicio usas?
- [ ] Azure App Service
- [x] Azure Virtual Desktop
- [ ] Azure Container Instances
- [ ] Azure Bastion
Explicación: Azure Virtual Desktop virtualiza escritorios y aplicaciones en Azure y es el único que ofrece Windows 11 multisesión.
Referencia: https://learn.microsoft.com/azure/virtual-desktop/overview

## Pregunta 121
Tema: Describe Azure compute and networking services
Tipo: single
Idioma: es
Vas a hospedar una aplicación web y una API REST sin administrar el sistema operativo, con escalado automático e integración con GitHub. ¿Qué opción de hospedaje usas?
- [ ] Máquinas virtuales de Azure
- [x] Azure App Service
- [ ] Azure Virtual Desktop
- [ ] Azure Data Box
Explicación: Azure App Service hospeda aplicaciones web, API y back-ends móviles como servicio administrado (PaaS), con escalado automático e implementación desde GitHub o Azure DevOps.
Referencia: https://learn.microsoft.com/training/modules/describe-azure-compute-networking-services/7-describe-application-hosting-options

## Pregunta 122
Tema: Describe Azure compute and networking services
Tipo: single
Idioma: es
Debes conectar dos redes virtuales que están en regiones distintas para que sus VMs se comuniquen con IP privadas, sin gateways y con el tráfico por la red troncal de Microsoft. ¿Qué usas?
- [ ] Un VPN Gateway en cada red
- [x] Emparejamiento global de redes virtuales (global VNet peering)
- [ ] Azure DNS
- [ ] Un punto de conexión público
Explicación: El emparejamiento de redes virtuales conecta redes de la misma región o, en su versión global, de regiones distintas. El tráfico es privado y viaja por la red troncal de Microsoft, sin internet ni gateways.
Referencia: https://learn.microsoft.com/azure/virtual-network/virtual-network-peering-overview

## Pregunta 123
Tema: Describe Azure compute and networking services
Tipo: vf
Idioma: es
Con Azure DNS puedes comprar y registrar un nombre de dominio nuevo.
- [ ] Verdadero
- [x] Falso
Explicación: Azure DNS hospeda y resuelve tus zonas DNS, pero no vende dominios. El dominio se compra en un registrador (también se puede comprar a través de App Service) y luego puedes delegar su DNS a Azure.

# --- Bloque 12: Identidad y gobernanza ---

## Pregunta 124
Tema: Describe Azure identity, access, and security
Tipo: single
Idioma: es
Los usuarios quieren iniciar sesión una sola vez y acceder a muchas aplicaciones sin volver a escribir sus credenciales. ¿Qué capacidad de Microsoft Entra ID lo permite?
- [ ] Autenticación multifactor
- [x] Inicio de sesión único (SSO)
- [ ] Acceso condicional
- [ ] RBAC
Explicación: El SSO permite usar una sola identidad y un solo inicio de sesión para acceder a varias aplicaciones. Además reduce la cantidad de contraseñas que hay que recordar y administrar.

## Pregunta 125
Tema: Describe Azure identity, access, and security
Tipo: multiple
Idioma: es
¿Qué dos señales puede evaluar el Acceso condicional de Microsoft Entra para decidir si permite el acceso, lo bloquea o exige MFA? (Elige dos)
- [x] La ubicación o dirección IP desde la que inicia sesión el usuario
- [x] El estado del dispositivo (por ejemplo, si cumple las directivas)
- [ ] El nivel de acceso (Hot o Cool) de la cuenta de Storage
- [ ] El tamaño de la máquina virtual
Explicación: El Acceso condicional evalúa señales como el usuario o grupo, la ubicación, el dispositivo, la aplicación y el riesgo del inicio de sesión, y decide permitir, bloquear o exigir controles adicionales como MFA.
Referencia: https://learn.microsoft.com/entra/external-id/authentication-conditional-access

## Pregunta 126
Tema: Describe Azure identity, access, and security
Tipo: single
Idioma: es
Debes dar acceso a tus aplicaciones a empleados de una empresa socia, y que inicien sesión con sus propias credenciales corporativas. ¿Qué usas?
- [x] Colaboración B2B de Microsoft Entra (identidades externas)
- [ ] Microsoft Entra Domain Services
- [ ] Crear una cuenta nueva en tu directorio para cada socio
- [ ] Azure Key Vault
Explicación: La colaboración B2B invita a usuarios externos como invitados; se autentican con su propia organización o proveedor de identidad. Para aplicaciones dirigidas a clientes se usan las opciones de identidad para clientes (antes B2C).
Referencia: https://learn.microsoft.com/entra/external-id/authentication-conditional-access

## Pregunta 127
Tema: Describe Azure identity, access, and security
Tipo: vf
Idioma: es
La autenticación multifactor exige dos o más elementos de categorías distintas: algo que sabes, algo que tienes o algo que eres.
- [x] Verdadero
- [ ] Falso
Explicación: Por ejemplo, una contraseña (algo que sabes) más un código del teléfono (algo que tienes) o una huella (algo que eres). Dos contraseñas no cuentan como MFA.

## Pregunta 128
Tema: Describe features and tools in Azure for governance and compliance
Tipo: vf
Idioma: es
Con un bloqueo de tipo ReadOnly (Solo lectura), los usuarios autorizados pueden modificar el recurso, pero no eliminarlo.
- [ ] Verdadero
- [x] Falso
Explicación: Eso describe el bloqueo CanNotDelete (Eliminación no permitida). ReadOnly impide tanto modificar como eliminar: es como dejar a todos con permisos de lector, sin importar su rol.
Referencia: https://learn.microsoft.com/azure/azure-resource-manager/management/lock-resources

## Pregunta 129
Tema: Describe features and tools in Azure for governance and compliance
Tipo: single
Idioma: es
Quieres asignar de una sola vez un conjunto de definiciones de Azure Policy relacionadas con un mismo objetivo de cumplimiento (por ejemplo, una norma regulatoria). ¿Qué usas?
- [ ] Un bloqueo de recursos
- [x] Una iniciativa de Azure Policy
- [ ] Un grupo de recursos
- [ ] Una etiqueta
Explicación: Una iniciativa agrupa varias definiciones de directivas para asignarlas y seguir su cumplimiento como una unidad. Azure Policy incluye iniciativas integradas, por ejemplo para normas regulatorias.
Referencia: https://learn.microsoft.com/azure/governance/policy/concepts/initiative-definition-structure
