# AZ-900: preguntas adicionales (2026) — Formato TestMaker
# Complemento de AZ-900-testmaker.md (continúa la numeración desde la Pregunta 79).
# 22 preguntas basadas en documentación de Microsoft Learn, enfocadas en temas del
# temario vigente (skills measured del 20-jul-2026) que no cubría el archivo original.

# --- Bloque 5: Almacenamiento y migración ---

## Pregunta 79
Tema: Describe Azure storage services
Tipo: single
Idioma: es
Debes guardar respaldos que casi nunca se leen y que se conservarán por años. Quieres el menor costo de almacenamiento posible y puedes esperar horas para recuperarlos. ¿Qué nivel de acceso de Blob Storage usas?
- [ ] Frecuente (Hot)
- [ ] Esporádico (Cool)
- [ ] Frío (Cold)
- [x] Archivo (Archive)
Explicación: El nivel Archive es un nivel sin conexión (offline) con el menor costo de almacenamiento, pero con mayor costo y latencia de recuperación (del orden de horas). Se recomienda mantener los datos ahí al menos 180 días.
Referencia: https://learn.microsoft.com/azure/storage/blobs/access-tiers-overview

## Pregunta 80
Tema: Describe Azure storage services
Tipo: vf
Idioma: es
Un blob que está en el nivel Archive se puede leer o descargar directamente, igual que uno del nivel Hot.
- [ ] Verdadero
- [x] Falso
Explicación: Mientras está en Archive, el blob está sin conexión y no se puede leer ni modificar. Primero hay que rehidratarlo a un nivel en línea (Hot, Cool o Cold), lo que puede tardar hasta 15 horas.
Referencia: https://learn.microsoft.com/azure/storage/blobs/archive-rehydrate-overview

## Pregunta 81
Tema: Describe Azure storage services
Tipo: single
Idioma: es
Tu cuenta de Storage debe copiar los datos a una región secundaria y permitir que la aplicación lea desde esa región aunque la región principal esté caída. ¿Qué opción de redundancia eliges?
- [ ] LRS
- [ ] ZRS
- [ ] GRS
- [x] RA-GRS
Explicación: GRS replica a la región secundaria, pero esos datos solo se pueden leer después de una conmutación por error (failover). RA-GRS agrega acceso de lectura a la región secundaria en todo momento.
Referencia: https://learn.microsoft.com/azure/storage/common/storage-redundancy

## Pregunta 82
Tema: Describe Azure storage services
Tipo: vf
Idioma: es
El almacenamiento con redundancia de zona (ZRS) protege tus datos ante la caída completa de una región de Azure.
- [ ] Verdadero
- [x] Falso
Explicación: ZRS copia los datos en tres zonas de disponibilidad de la misma región, así que protege ante la falla de un datacenter, pero no ante la caída de toda la región. Para eso se necesita GRS o GZRS.
Referencia: https://learn.microsoft.com/azure/storage/common/storage-redundancy

## Pregunta 83
Tema: Describe Azure storage services
Tipo: single
Idioma: es
Necesitas mover cientos de terabytes a Azure, pero tu conexión a internet es lenta y cara. ¿Qué solución recomiendas?
- [ ] AzCopy
- [x] Azure Data Box
- [ ] Azure Storage Explorer
- [ ] Azure File Sync
Explicación: Azure Data Box es un dispositivo físico que Microsoft te envía: copias los datos localmente, lo devuelves y Microsoft los carga en tu cuenta de Storage. Sirve cuando copiar por red es muy lento, costoso o no es posible.
Referencia: https://learn.microsoft.com/azure/storage/common/storage-migration-tools

## Pregunta 84
Tema: Describe Azure storage services
Tipo: single
Idioma: es
Quieres centralizar los archivos de tus sucursales en Azure Files, pero mantener un servidor Windows local en cada sucursal como caché para acceso rápido. ¿Qué usas?
- [ ] Azure Data Box
- [ ] AzCopy
- [x] Azure File Sync
- [ ] Azure Migrate
Explicación: Azure File Sync sincroniza recursos compartidos de Azure Files con servidores Windows locales, que actúan como caché del contenido.
Referencia: https://learn.microsoft.com/azure/storage/file-sync/file-sync-deployment-guide

## Pregunta 85
Tema: Describe Azure storage services
Tipo: single
Idioma: es
Antes de migrar, debes descubrir tus servidores on-premises, evaluar si son aptos para Azure y estimar su tamaño y costo en la nube. ¿Qué servicio usas?
- [x] Azure Migrate
- [ ] Azure Data Box
- [ ] Azure Arc
- [ ] Azure Advisor
Explicación: Azure Migrate es el centro para descubrir, evaluar y migrar servidores, bases de datos y aplicaciones on-premises a Azure.

# --- Bloque 6: Arquitectura, cómputo y redes ---

## Pregunta 86
Tema: Describe the core architectural components of Azure
Tipo: single
Idioma: es
Tu empresa tiene 30 suscripciones y quiere aplicar la misma Azure Policy y los mismos permisos a todas con una sola asignación. ¿Qué usas?
- [ ] Un grupo de recursos
- [x] Un grupo de administración
- [ ] Una etiqueta
- [ ] Una región
Explicación: Los grupos de administración están por sobre las suscripciones; las directivas y roles asignados ahí se heredan a todas las suscripciones que contienen.
Referencia: https://learn.microsoft.com/azure/governance/management-groups/overview

## Pregunta 87
Tema: Describe the core architectural components of Azure
Tipo: vf
Idioma: es
Una misma suscripción puede pertenecer a dos grupos de administración al mismo tiempo.
- [ ] Verdadero
- [x] Falso
Explicación: Cada grupo de administración y cada suscripción tienen un solo padre. Un grupo de administración sí puede tener muchos hijos.
Referencia: https://learn.microsoft.com/azure/governance/management-groups/overview

## Pregunta 88
Tema: Describe the core architectural components of Azure
Tipo: vf
Idioma: es
Un árbol de grupos de administración admite hasta seis niveles de profundidad, sin contar el nivel raíz ni el de suscripción.
- [x] Verdadero
- [ ] Falso
Explicación: Es el límite documentado: hasta seis niveles bajo el grupo raíz, sin contar las suscripciones.
Referencia: https://learn.microsoft.com/azure/governance/management-groups/overview

## Pregunta 89
Tema: Describe Azure compute and networking services
Tipo: single
Idioma: es
En un conjunto de disponibilidad (availability set), ¿cómo se llama el grupo de VMs que comparte la misma fuente de energía y el mismo switch de red?
- [x] Dominio de error (fault domain)
- [ ] Dominio de actualización (update domain)
- [ ] Zona de disponibilidad
- [ ] Par de regiones
Explicación: El dominio de error agrupa hardware que comparte energía y red. El dominio de actualización agrupa las VMs que se pueden reiniciar al mismo tiempo durante el mantenimiento.
Referencia: https://learn.microsoft.com/azure/virtual-machines/availability-set-overview

## Pregunta 90
Tema: Describe Azure compute and networking services
Tipo: single
Idioma: es
Una aplicación necesita un grupo de VMs idénticas cuya cantidad aumente o disminuya automáticamente según la demanda. ¿Qué usas?
- [ ] Un conjunto de disponibilidad
- [x] Virtual Machine Scale Sets
- [ ] Azure Virtual Desktop
- [ ] Un grupo de recursos
Explicación: Los Virtual Machine Scale Sets administran un conjunto de VMs como un solo recurso y pueden escalar automáticamente según la demanda o un horario.
Referencia: https://learn.microsoft.com/azure/virtual-machines/availability-set-overview

## Pregunta 91
Tema: Describe Azure compute and networking services
Tipo: single
Idioma: es
Las VMs de una red virtual deben conectarse a una base Azure SQL Database usando una IP privada de esa red, sin pasar por el endpoint público. ¿Qué configuras?
- [ ] Un NSG
- [x] Un punto de conexión privado (private endpoint)
- [ ] Un VPN Gateway
- [ ] Azure DNS público
Explicación: Un private endpoint es una interfaz de red con una IP privada de tu red virtual que conecta de forma privada con el servicio mediante Azure Private Link.
Referencia: https://learn.microsoft.com/azure/private-link/private-endpoint-overview

# --- Bloque 7: Identidad, acceso y seguridad ---

## Pregunta 92
Tema: Describe Azure identity, access, and security
Tipo: single
Idioma: es
Vas a llevar a Azure una aplicación antigua que necesita unirse a un dominio y usar LDAP y Kerberos. No quieres desplegar ni parchear controladores de dominio. ¿Qué usas?
- [ ] Microsoft Entra ID por sí solo
- [x] Microsoft Entra Domain Services
- [ ] Controladores de dominio en VMs de Azure
- [ ] Microsoft Entra ID Protection
Explicación: Microsoft Entra Domain Services ofrece un dominio administrado (unión a dominio, directivas de grupo, LDAP, Kerberos/NTLM) sin que tengas que administrar los controladores de dominio.
Referencia: https://learn.microsoft.com/entra/identity/domain-services/overview

## Pregunta 93
Tema: Describe Azure identity, access, and security
Tipo: multiple
Idioma: es
¿Cuáles dos son métodos de autenticación sin contraseña (passwordless) en Microsoft Entra ID?
- [x] Windows Hello para empresas
- [ ] Contraseña más un código por SMS
- [x] Llave de seguridad FIDO2
- [ ] Preguntas de seguridad
Explicación: Windows Hello para empresas (PIN o biometría) y las llaves FIDO2/passkeys reemplazan la contraseña. Un código SMS junto a una contraseña es MFA, pero sigue usando contraseña.
Referencia: https://learn.microsoft.com/windows/security/identity-protection/hello-for-business/

## Pregunta 94
Tema: Describe Azure identity, access, and security
Tipo: single
Idioma: es
¿Qué principio de Zero Trust indica que hay que minimizar el radio de impacto, segmentar el acceso y cifrar de extremo a extremo?
- [ ] Verificar explícitamente
- [ ] Usar acceso con privilegios mínimos
- [x] Asumir que hay una vulneración (assume breach)
- [ ] Confiar en la red interna
Explicación: Los tres principios son verificar explícitamente, usar privilegios mínimos y asumir vulneración. Este último busca limitar el daño si un atacante logra entrar.
Referencia: https://learn.microsoft.com/azure/security/fundamentals/zero-trust

## Pregunta 95
Tema: Describe Azure identity, access, and security
Tipo: single
Idioma: es
En el modelo de defensa en profundidad, ¿qué capa usa protección contra DDoS y firewalls en el borde para filtrar ataques a gran escala antes de que lleguen a la red?
- [ ] Seguridad física
- [ ] Identidad y acceso
- [x] Perímetro
- [ ] Datos
Explicación: La capa de perímetro protege el borde de la red con DDoS Protection y firewalls perimetrales. Las capas son: seguridad física, identidad y acceso, perímetro, red, cómputo, aplicación y datos.

## Pregunta 96
Tema: Describe Azure identity, access, and security
Tipo: single
Idioma: es
Quieres ver un puntaje de seguridad y recomendaciones de configuración para tus recursos en Azure, AWS y Google Cloud desde un solo lugar. ¿Qué usas?
- [ ] Azure Advisor
- [x] Microsoft Defender for Cloud
- [ ] Azure Policy
- [ ] Microsoft Entra ID Protection
Explicación: Defender for Cloud ofrece administración de la postura de seguridad (CSPM) con Secure Score y recomendaciones, y se conecta también a AWS y GCP.
Referencia: https://learn.microsoft.com/azure/defender-for-cloud/defender-for-cloud-introduction

# --- Bloque 8: Gestión, gobernanza y monitoreo ---

## Pregunta 97
Tema: Describe features and tools for managing and deploying Azure resources
Tipo: single
Idioma: es
Tienes servidores Windows y Linux en tu datacenter y en otra nube. Quieres verlos como recursos de Azure y aplicarles Azure Policy y etiquetas. ¿Qué usas?
- [ ] Azure Migrate
- [x] Azure Arc
- [ ] Azure Resource Manager por sí solo
- [ ] Azure Virtual Desktop
Explicación: Azure Arc proyecta servidores, clústeres de Kubernetes y bases de datos externos a Azure Resource Manager para administrarlos y gobernarlos como si estuvieran en Azure.
Referencia: https://learn.microsoft.com/azure/azure-arc/overview

## Pregunta 98
Tema: Describe features and tools in Azure for governance and compliance
Tipo: single
Idioma: es
Debes descubrir y clasificar datos sensibles en Azure, en tus servidores on-premises y en buckets de Amazon S3, y tener un mapa unificado de ellos. ¿Qué servicio usas?
- [ ] Azure Policy
- [ ] Azure Key Vault
- [x] Microsoft Purview
- [ ] Bloqueos de recursos
Explicación: Microsoft Purview ofrece gobernanza unificada de datos: escanea y clasifica fuentes multinube y on-premises y las organiza en su Data Map.
Referencia: https://learn.microsoft.com/purview/data-governance-overview

## Pregunta 99
Tema: Describe cost management in Azure
Tipo: single
Idioma: es
Antes de desplegar nada, quieres estimar cuánto costará al mes una solución con dos VMs y una base de datos. ¿Qué herramienta usas?
- [x] La calculadora de precios de Azure
- [ ] Microsoft Cost Management
- [ ] Azure Advisor
- [ ] Azure Service Health
Explicación: La calculadora de precios estima costos a partir del uso previsto antes de desplegar. Cost Management analiza y controla lo que ya estás gastando.
Referencia: https://learn.microsoft.com/azure/cost-management-billing/costs/pricing-calculator

## Pregunta 100
Tema: Describe cost management in Azure
Tipo: single
Idioma: es
Quieres recibir un correo cuando el gasto de una suscripción supere el 80 % de un monto mensual definido. ¿Qué configuras?
- [ ] Una Azure Policy
- [x] Un presupuesto (budget) en Microsoft Cost Management
- [ ] Un bloqueo de recursos
- [ ] Una alerta de Service Health
Explicación: Los presupuestos de Cost Management envían alertas cuando el costo real o el previsto supera los umbrales definidos.
Referencia: https://learn.microsoft.com/azure/cost-management-billing/costs/overview-cost-management

## Pregunta 101
Tema: Describe monitoring tools in Azure
Tipo: single
Idioma: es
Necesitas monitorear el rendimiento, los tiempos de respuesta y las excepciones de una aplicación web en producción. ¿Qué característica de Azure Monitor usas?
- [ ] Registro de actividad (Activity Log)
- [x] Application Insights
- [ ] Azure Service Health
- [ ] Azure Advisor
Explicación: Application Insights es la característica de Azure Monitor para monitorear aplicaciones: rendimiento, solicitudes, dependencias y excepciones.

## Pregunta 102
Tema: Describe monitoring tools in Azure
Tipo: vf
Idioma: es
Con Log Analytics puedes escribir consultas sobre los registros recopilados por Azure Monitor.
- [x] Verdadero
- [ ] Falso
Explicación: Log Analytics es la herramienta de Azure Monitor para editar y ejecutar consultas (en lenguaje KQL) sobre los datos de registro.
