# SC-900: banco de preguntas — Formato TestMaker
# 69 preguntas propias basadas en la documentación de Microsoft Learn y en el temario
# vigente (skills measured del 21-oct-2026). Los "Tema:" coinciden con las áreas del
# examen SC-900 creado por scripts\crear-sc900.ps1.

# --- Dominio 1: Conceptos de seguridad, cumplimiento e identidad (10–15 %) ---

## Pregunta 1
Tema: Describe security and compliance concepts
Tipo: single
Idioma: es
Según el modelo de responsabilidad compartida, ¿cuál de estas responsabilidades queda SIEMPRE en manos del cliente, sin importar si usa on-premises, IaaS, PaaS o SaaS?
- [ ] La seguridad física del datacenter
- [ ] El sistema operativo
- [x] La información y los datos
- [ ] Los controles de red física
Explicación: En todos los modelos el cliente sigue siendo responsable de su información y datos, de los dispositivos (móviles y PC) y de las cuentas e identidades. Lo que pasa al proveedor depende del modelo: en SaaS el proveedor administra casi todo lo demás.
Referencia: https://learn.microsoft.com/azure/security/fundamentals/shared-responsibility

## Pregunta 2
Tema: Describe security and compliance concepts
Tipo: vf
Idioma: es
En un servicio SaaS, el proveedor de nube asume toda la responsabilidad de seguridad y el cliente no tiene nada que proteger.
- [ ] Verdadero
- [x] Falso
Explicación: Incluso en SaaS el cliente sigue a cargo de sus datos, sus dispositivos y sus cuentas e identidades (por ejemplo, exigir MFA o configurar bien los permisos).
Referencia: https://learn.microsoft.com/azure/security/fundamentals/shared-responsibility

## Pregunta 3
Tema: Describe security and compliance concepts
Tipo: single
Idioma: es
¿Cuál es la idea central de la defensa en profundidad (defense-in-depth)?
- [ ] Concentrar toda la inversión en un firewall perimetral muy robusto
- [x] Usar varias capas de protección para que, si una falla, las siguientes frenen o detengan el ataque
- [ ] Cifrar todos los datos con una sola clave maestra
- [ ] Confiar en los usuarios que están dentro de la red corporativa
Explicación: La defensa en profundidad aplica controles en capas (seguridad física, identidad y acceso, perímetro, red, cómputo, aplicación y datos) para ralentizar el avance de un atacante y evitar depender de un único mecanismo.
Referencia: https://learn.microsoft.com/credentials/certifications/resources/study-guides/sc-900

## Pregunta 4
Tema: Describe security and compliance concepts
Tipo: multiple
Idioma: es
¿Cuáles son los tres principios rectores del modelo Zero Trust? (Elige 3)
- [x] Verificar explícitamente
- [x] Usar acceso con privilegios mínimos
- [x] Asumir que hay una vulneración
- [ ] Confiar en todo lo que está dentro de la red corporativa
Explicación: Zero Trust se basa en "nunca confiar, siempre verificar": verificar explícitamente con todas las señales disponibles, dar el mínimo privilegio (JIT/JEA) y asumir la vulneración (segmentar, cifrar de extremo a extremo y monitorear).
Referencia: https://learn.microsoft.com/security/zero-trust/zero-trust-overview

## Pregunta 5
Tema: Describe security and compliance concepts
Tipo: single
Idioma: es
¿Qué característica distingue al cifrado asimétrico?
- [ ] Usa la misma clave para cifrar y descifrar
- [x] Usa un par de claves: una pública y una privada
- [ ] No es reversible
- [ ] Solo sirve para datos en reposo
Explicación: El cifrado asimétrico usa un par de claves relacionadas: lo que se cifra con una solo se descifra con la otra. El simétrico usa una sola clave compartida. El hash, a diferencia de ambos, no es reversible.
Referencia: https://learn.microsoft.com/credentials/certifications/resources/study-guides/sc-900

## Pregunta 6
Tema: Describe security and compliance concepts
Tipo: vf
Idioma: es
El hash es un proceso reversible: con la clave correcta se puede recuperar el texto original.
- [ ] Verdadero
- [x] Falso
Explicación: El hash es unidireccional y no usa clave para "descifrar". La misma entrada siempre produce el mismo resultado, por eso se usa para guardar contraseñas (comparando hashes) y verificar integridad. Para dificultar ataques de diccionario se agrega una sal (salting).
Referencia: https://learn.microsoft.com/credentials/certifications/resources/study-guides/sc-900

## Pregunta 7
Tema: Describe security and compliance concepts
Tipo: single
Idioma: es
Un regulador exige que los datos de clientes queden sujetos a las leyes del país donde se recopilaron y se almacenan. ¿Qué concepto de GRC describe esto?
- [ ] Residencia de datos
- [x] Soberanía de datos
- [ ] Privacidad de datos
- [ ] Clasificación de datos
Explicación: La soberanía de datos indica que los datos están sujetos a las leyes del país o región donde se recopilan, guardan o procesan. La residencia de datos se refiere a las reglas sobre la ubicación física donde pueden almacenarse.
Referencia: https://learn.microsoft.com/credentials/certifications/resources/study-guides/sc-900

## Pregunta 8
Tema: Define identity concepts
Tipo: single
Idioma: es
Un usuario ingresa su nombre de usuario y contraseña para demostrar quién es. ¿Qué proceso está ocurriendo?
- [x] Autenticación
- [ ] Autorización
- [ ] Auditoría
- [ ] Federación
Explicación: La autenticación (AuthN) comprueba la identidad ("quién eres"). La autorización (AuthZ) ocurre después y decide a qué recursos puede acceder y qué puede hacer.
Referencia: https://learn.microsoft.com/credentials/certifications/resources/study-guides/sc-900

## Pregunta 9
Tema: Define identity concepts
Tipo: vf
Idioma: es
En un entorno con trabajo remoto, dispositivos personales y aplicaciones SaaS, la identidad se considera el perímetro principal de seguridad.
- [x] Verdadero
- [ ] Falso
Explicación: Como los datos y usuarios ya no están dentro de una red corporativa cerrada, el control de acceso se centra en la identidad. Por eso Microsoft la describe como el perímetro principal de seguridad.
Referencia: https://learn.microsoft.com/credentials/certifications/resources/study-guides/sc-900

## Pregunta 10
Tema: Define identity concepts
Tipo: vf
Idioma: es
En la federación de identidades, la relación de confianza entre organizaciones siempre es bidireccional.
- [ ] Verdadero
- [x] Falso
Explicación: La federación permite acceder a recursos de otra organización con las credenciales del propio proveedor de identidad gracias a una relación de confianza, pero esa confianza no es necesariamente bidireccional.
Referencia: https://learn.microsoft.com/credentials/certifications/resources/study-guides/sc-900

## Pregunta 11
Tema: Define identity concepts
Tipo: single
Idioma: es
¿Cuál es el servicio de directorio tradicional de Windows Server que se usa on-premises para administrar usuarios, equipos y políticas de dominio?
- [ ] Microsoft Entra ID
- [x] Active Directory Domain Services (AD DS)
- [ ] Microsoft Entra Connect
- [ ] Azure Key Vault
Explicación: AD DS es el servicio de directorio on-premises (dominios, Kerberos, LDAP, GPO). Microsoft Entra ID es el servicio de identidad en la nube y no es simplemente "AD DS en la nube".
Referencia: https://learn.microsoft.com/credentials/certifications/resources/study-guides/sc-900

## Pregunta 12
Tema: Define identity concepts
Tipo: single
Idioma: es
¿Qué hace un proveedor de identidad (IdP) moderno como Microsoft Entra ID?
- [ ] Solo almacena archivos de los usuarios
- [x] Crea, mantiene y administra identidades y ofrece servicios de autenticación y autorización a las aplicaciones
- [ ] Filtra el tráfico de red entre subredes
- [ ] Clasifica documentos según su sensibilidad
Explicación: Con un IdP la aplicación no maneja contraseñas: delega la autenticación en el proveedor, que emite tokens (por ejemplo con OAuth 2.0 y OpenID Connect). Esto permite SSO y controles centralizados.
Referencia: https://learn.microsoft.com/credentials/certifications/resources/study-guides/sc-900

# --- Dominio 2: Microsoft Entra (25–30 %) ---

## Pregunta 13
Tema: Describe function and identity types of Microsoft Entra ID
Tipo: single
Idioma: es
Una app que corre en una VM de Azure debe leer secretos de Azure Key Vault sin guardar credenciales en el código. ¿Qué tipo de identidad usas?
- [ ] Una cuenta de usuario invitado
- [x] Una identidad administrada (managed identity)
- [ ] Un usuario sincronizado desde AD DS
- [ ] Una cuenta local de la VM
Explicación: Las identidades administradas son identidades de carga de trabajo (workload identities) cuyas credenciales gestiona Azure automáticamente. La app obtiene tokens de Entra ID sin almacenar secretos.
Referencia: https://learn.microsoft.com/entra/identity/managed-identities-azure-resources/overview

## Pregunta 14
Tema: Describe function and identity types of Microsoft Entra ID
Tipo: vf
Idioma: es
Una identidad administrada asignada por el sistema se elimina automáticamente cuando se elimina el recurso de Azure al que está asociada.
- [x] Verdadero
- [ ] Falso
Explicación: La asignada por el sistema comparte el ciclo de vida del recurso. La asignada por el usuario es un recurso independiente, se puede asignar a varios recursos y no se elimina con ellos.
Referencia: https://learn.microsoft.com/entra/identity/managed-identities-azure-resources/overview

## Pregunta 15
Tema: Describe function and identity types of Microsoft Entra ID
Tipo: single
Idioma: es
Los empleados usan su celular personal (BYOD) para acceder a recursos de la empresa con su cuenta de trabajo. ¿Qué tipo de identidad de dispositivo corresponde?
- [x] Microsoft Entra registered
- [ ] Microsoft Entra joined
- [ ] Microsoft Entra hybrid joined
- [ ] Unido a un dominio de AD DS solamente
Explicación: Registered es para dispositivos personales que inician sesión con una cuenta personal y agregan la de trabajo. Joined es para equipos de la organización unidos solo a Entra ID, y hybrid joined para equipos unidos al AD on-premises y a Entra ID.
Referencia: https://learn.microsoft.com/entra/identity/devices/overview

## Pregunta 16
Tema: Describe function and identity types of Microsoft Entra ID
Tipo: single
Idioma: es
Necesitas que consultores de una empresa partner accedan a un sitio de SharePoint usando sus propias credenciales corporativas. ¿Qué funcionalidad de Microsoft Entra usas?
- [x] Colaboración B2B (External ID)
- [ ] Privileged Identity Management
- [ ] Identidades administradas
- [ ] Microsoft Entra Connect
Explicación: Con B2B collaboration se invita a usuarios externos como invitados; ellos se autentican con su propio proveedor de identidad y tú controlas a qué recursos acceden.
Referencia: https://learn.microsoft.com/entra/external-id/what-is-b2b

## Pregunta 17
Tema: Describe function and identity types of Microsoft Entra ID
Tipo: single
Idioma: es
En identidad híbrida, ¿qué método de autenticación sincroniza un hash del hash de la contraseña desde AD DS hacia Microsoft Entra ID, permitiendo autenticar en la nube aunque el AD on-premises no esté disponible?
- [x] Sincronización de hash de contraseña (PHS)
- [ ] Autenticación de paso a través (PTA)
- [ ] Federación con AD FS
- [ ] Autenticación basada en certificados
Explicación: Con PHS la validación ocurre en Entra ID. Con PTA, un agente on-premises valida la contraseña contra AD DS, por lo que depende de la infraestructura local. La sincronización se hace con Microsoft Entra Connect Sync o Cloud Sync.
Referencia: https://learn.microsoft.com/entra/identity/hybrid/connect/choose-ad-authn

# --- Autenticación ---

## Pregunta 18
Tema: Describe authentication capabilities of Microsoft Entra ID
Tipo: multiple
Idioma: es
¿Cuáles de estos son métodos de autenticación sin contraseña (passwordless) en Microsoft Entra ID? (Elige 3)
- [x] Windows Hello para empresas
- [x] Claves de seguridad FIDO2 / passkeys
- [x] Microsoft Authenticator con inicio de sesión sin contraseña
- [ ] Contraseña + pregunta de seguridad
Explicación: Windows Hello para empresas, las passkeys/FIDO2 y el inicio de sesión telefónico con Authenticator reemplazan la contraseña por algo que tienes más un PIN o biometría.
Referencia: https://learn.microsoft.com/entra/identity/authentication/concept-authentication-passwordless

## Pregunta 19
Tema: Describe authentication capabilities of Microsoft Entra ID
Tipo: single
Idioma: es
¿Qué combinación cumple con la autenticación multifactor (MFA)?
- [ ] Una contraseña y un PIN
- [x] Una contraseña y un código de la app Authenticator en el celular
- [ ] Dos preguntas de seguridad
- [ ] Una contraseña larga y compleja
Explicación: MFA exige factores de al menos dos categorías distintas: algo que sabes (contraseña, PIN), algo que tienes (teléfono, llave) y algo que eres (biometría). Contraseña + PIN son ambos "algo que sabes".
Referencia: https://learn.microsoft.com/entra/identity/authentication/concept-mfa-howitworks

## Pregunta 20
Tema: Describe authentication capabilities of Microsoft Entra ID
Tipo: single
Idioma: es
Una pyme con licencias gratuitas de Microsoft Entra ID quiere activar una protección básica que exija registrar MFA a todos los usuarios y bloquee la autenticación heredada. ¿Qué usa?
- [ ] Directivas de acceso condicional
- [x] Valores predeterminados de seguridad (security defaults)
- [ ] Privileged Identity Management
- [ ] Microsoft Entra ID Protection
Explicación: Los security defaults son gratuitos y aplican una configuración básica recomendada. El acceso condicional permite reglas más finas, pero requiere Microsoft Entra ID P1.
Referencia: https://learn.microsoft.com/entra/fundamentals/security-defaults

## Pregunta 21
Tema: Describe authentication capabilities of Microsoft Entra ID
Tipo: single
Idioma: es
Quieres impedir que los usuarios usen contraseñas débiles como el nombre de la empresa o "Verano2026". ¿Qué capacidad configuras?
- [ ] Autoservicio de restablecimiento de contraseña (SSPR)
- [x] Protección de contraseñas con una lista personalizada de contraseñas prohibidas
- [ ] Bloqueo inteligente (smart lockout)
- [ ] Revisiones de acceso
Explicación: La protección de contraseñas de Entra combina una lista global de contraseñas prohibidas (que Microsoft mantiene) con una lista personalizada propia. También se puede extender al AD on-premises.
Referencia: https://learn.microsoft.com/entra/identity/authentication/concept-password-ban-bad

## Pregunta 22
Tema: Describe authentication capabilities of Microsoft Entra ID
Tipo: single
Idioma: es
¿Qué capacidad permite que un usuario que olvidó su contraseña la cambie por sí mismo, sin llamar a la mesa de ayuda?
- [x] Autoservicio de restablecimiento de contraseña (SSPR)
- [ ] Acceso condicional
- [ ] Bloqueo inteligente
- [ ] Microsoft Entra Connect Health
Explicación: SSPR permite restablecer la contraseña tras verificar la identidad con los métodos registrados (por ejemplo Authenticator o correo alternativo), lo que reduce los tickets de soporte.
Referencia: https://learn.microsoft.com/entra/identity/authentication/concept-sspr-howitworks

# --- Administración de acceso ---

## Pregunta 23
Tema: Describe access management capabilities of Microsoft Entra ID
Tipo: single
Idioma: es
¿Cómo funciona el acceso condicional de Microsoft Entra?
- [ ] Reemplaza la autenticación de primer factor
- [x] Evalúa señales (usuario, ubicación, dispositivo, aplicación, riesgo) y aplica decisiones tipo "si… entonces…" como bloquear o exigir MFA
- [ ] Cifra los correos que salen de la organización
- [ ] Clasifica automáticamente los documentos
Explicación: El acceso condicional es el motor de políticas de Zero Trust en Entra: combina señales para decidir si permite, bloquea o exige controles adicionales. Se evalúa después de la autenticación de primer factor.
Referencia: https://learn.microsoft.com/entra/identity/conditional-access/overview

## Pregunta 24
Tema: Describe access management capabilities of Microsoft Entra ID
Tipo: vf
Idioma: es
Las directivas de acceso condicional se aplican después de completar la autenticación de primer factor.
- [x] Verdadero
- [ ] Falso
Explicación: El acceso condicional no sirve como primera línea contra ataques como la denegación de servicio: actúa después del primer factor, sobre la decisión de acceso.
Referencia: https://learn.microsoft.com/entra/identity/conditional-access/overview

## Pregunta 25
Tema: Describe access management capabilities of Microsoft Entra ID
Tipo: single
Idioma: es
¿Qué licencia mínima se necesita para crear directivas de acceso condicional?
- [ ] Microsoft Entra ID Free
- [x] Microsoft Entra ID P1
- [ ] Ninguna, viene con cualquier suscripción de Azure
- [ ] Solo Microsoft Entra ID Governance
Explicación: El acceso condicional requiere Microsoft Entra ID P1 (incluido, por ejemplo, en Microsoft 365 E3 y Business Premium). Las directivas basadas en riesgo requieren P2.
Referencia: https://learn.microsoft.com/entra/identity/conditional-access/overview

## Pregunta 26
Tema: Describe access management capabilities of Microsoft Entra ID
Tipo: single
Idioma: es
Un técnico debe poder restablecer contraseñas de usuarios, pero no administrar suscripciones ni máquinas virtuales de Azure. ¿Qué usas?
- [x] Un rol de Microsoft Entra (por ejemplo, Administrador de soporte técnico)
- [ ] Un rol de Azure RBAC como Colaborador en la suscripción
- [ ] El rol de Administrador global
- [ ] Una directiva de Azure Policy
Explicación: Los roles de Microsoft Entra controlan recursos de Entra (usuarios, grupos, aplicaciones). Los roles de Azure RBAC controlan recursos de Azure (VM, storage). Asignar el rol más acotado cumple el privilegio mínimo.
Referencia: https://learn.microsoft.com/entra/identity/role-based-access-control/custom-overview

## Pregunta 27
Tema: Describe access management capabilities of Microsoft Entra ID
Tipo: vf
Idioma: es
Es buena práctica asignar el rol de Administrador global a todo el equipo de TI para evitar problemas de permisos.
- [ ] Verdadero
- [x] Falso
Explicación: Se debe aplicar el principio de privilegios mínimos: usar roles específicos y limitar los Administradores globales a muy pocas cuentas (idealmente protegidas con PIM).
Referencia: https://learn.microsoft.com/entra/identity/role-based-access-control/best-practices

# --- Protección y gobernanza de identidades ---

## Pregunta 28
Tema: Describe identity protection and governance capabilities of Microsoft Entra
Tipo: single
Idioma: es
Los administradores solo deben tener permisos elevados cuando los necesitan, por tiempo limitado y con aprobación. ¿Qué servicio lo permite?
- [ ] Microsoft Entra ID Protection
- [x] Microsoft Entra Privileged Identity Management (PIM)
- [ ] Revisiones de acceso
- [ ] Security defaults
Explicación: PIM ofrece acceso just-in-time y con límite de tiempo a roles privilegiados, aprobación, justificación, MFA al activar, notificaciones y un historial de auditoría.
Referencia: https://learn.microsoft.com/entra/id-governance/privileged-identity-management/pim-configure

## Pregunta 29
Tema: Describe identity protection and governance capabilities of Microsoft Entra
Tipo: single
Idioma: es
Cada trimestre, los dueños de un grupo deben confirmar si los usuarios invitados todavía necesitan acceso. ¿Qué funcionalidad usas?
- [x] Revisiones de acceso (access reviews)
- [ ] Acceso condicional
- [ ] Protección de contraseñas
- [ ] Microsoft Entra Connect
Explicación: Las revisiones de acceso permiten revisar de forma periódica la membresía de grupos, el acceso a aplicaciones y las asignaciones de roles, y quitar el acceso que ya no corresponde.
Referencia: https://learn.microsoft.com/entra/id-governance/access-reviews-overview

## Pregunta 30
Tema: Describe identity protection and governance capabilities of Microsoft Entra
Tipo: single
Idioma: es
Quieres agrupar en un solo "paquete" el acceso a un grupo de Teams, una app y un sitio de SharePoint para que los usuarios lo soliciten, con aprobación y vencimiento. ¿Qué capacidad de Microsoft Entra ID Governance usas?
- [x] Administración de derechos (entitlement management) con paquetes de acceso
- [ ] Privileged Identity Management
- [ ] Security defaults
- [ ] Bloqueo inteligente
Explicación: La administración de derechos permite definir paquetes de acceso con políticas de solicitud, aprobación y expiración, útil tanto para usuarios internos como externos.
Referencia: https://learn.microsoft.com/entra/id-governance/entitlement-management-overview

## Pregunta 31
Tema: Describe identity protection and governance capabilities of Microsoft Entra
Tipo: single
Idioma: es
Microsoft Entra ID Protection detecta que las credenciales de un usuario aparecieron en una filtración publicada en internet. ¿Qué tipo de riesgo es?
- [x] Riesgo de usuario
- [ ] Riesgo de inicio de sesión
- [ ] Riesgo de dispositivo
- [ ] Riesgo de aplicación
Explicación: El riesgo de usuario indica la probabilidad de que la identidad esté comprometida (por ejemplo, credenciales filtradas). El riesgo de inicio de sesión evalúa un intento concreto (IP anónima, viaje imposible, propiedades atípicas).
Referencia: https://learn.microsoft.com/entra/id-protection/concept-identity-protection-risks

## Pregunta 32
Tema: Describe identity protection and governance capabilities of Microsoft Entra
Tipo: single
Idioma: es
Un usuario inicia sesión desde Santiago y, 10 minutos después, desde Tokio. ¿Qué detección de riesgo de inicio de sesión puede generar ID Protection?
- [ ] Credenciales filtradas
- [x] Viaje atípico (atypical travel)
- [ ] Contraseña prohibida
- [ ] Dispositivo no conforme
Explicación: El viaje atípico detecta inicios de sesión desde ubicaciones geográficamente lejanas en un tiempo menor que el necesario para viajar entre ellas.
Referencia: https://learn.microsoft.com/entra/id-protection/concept-identity-protection-risks

## Pregunta 33
Tema: Describe identity protection and governance capabilities of Microsoft Entra
Tipo: single
Idioma: es
¿Qué capacidad de Microsoft Entra ID Governance automatiza tareas cuando una persona entra, cambia de área o deja la organización (joiner-mover-leaver)?
- [x] Flujos de trabajo del ciclo de vida (lifecycle workflows)
- [ ] Acceso condicional
- [ ] Microsoft Entra ID Protection
- [ ] Azure Policy
Explicación: Los lifecycle workflows ejecutan tareas automáticas según el ciclo de vida del empleado, por ejemplo generar un Temporary Access Pass el primer día o quitar accesos al salir.
Referencia: https://learn.microsoft.com/entra/id-governance/what-are-lifecycle-workflows

# --- Dominio 3: Soluciones de seguridad de Microsoft (35–40 %) ---

## Pregunta 34
Tema: Describe core infrastructure security services in Azure
Tipo: single
Idioma: es
¿Qué servicio protege los recursos de Azure con IP pública frente a ataques de denegación de servicio distribuida, con ajuste automático y telemetría de ataques?
- [ ] Azure Firewall
- [x] Azure DDoS Protection
- [ ] Azure Bastion
- [ ] Network Security Groups
Explicación: Azure DDoS Protection (niveles Network Protection e IP Protection) agrega mitigación ajustada a cada recurso, alertas y métricas por sobre la protección de infraestructura básica que Azure ya incluye.
Referencia: https://learn.microsoft.com/azure/ddos-protection/ddos-protection-overview

## Pregunta 35
Tema: Describe core infrastructure security services in Azure
Tipo: single
Idioma: es
Necesitas un firewall administrado y con estado, de alta disponibilidad integrada, que filtre tráfico entre varias VNets usando también inteligencia de amenazas de Microsoft. ¿Qué servicio eliges?
- [x] Azure Firewall
- [ ] Azure Web Application Firewall
- [ ] Network Security Group
- [ ] Azure DDoS Protection
Explicación: Azure Firewall es un firewall como servicio, con estado, escalable y con filtrado por inteligencia de amenazas. Suele desplegarse en una VNet hub para controlar el tráfico de varias VNets spoke.
Referencia: https://learn.microsoft.com/azure/firewall/overview

## Pregunta 36
Tema: Describe core infrastructure security services in Azure
Tipo: single
Idioma: es
Tu aplicación web pública recibe intentos de inyección SQL y cross-site scripting (XSS). ¿Qué servicio la protege específicamente?
- [ ] Azure Bastion
- [x] Azure Web Application Firewall (WAF)
- [ ] Azure Key Vault
- [ ] Microsoft Entra ID Protection
Explicación: El WAF protege aplicaciones web de vulnerabilidades comunes (como las del OWASP Top 10). Se despliega con Azure Application Gateway, Azure Front Door o Azure CDN.
Referencia: https://learn.microsoft.com/azure/web-application-firewall/overview

## Pregunta 37
Tema: Describe core infrastructure security services in Azure
Tipo: vf
Idioma: es
En un Network Security Group, las reglas con número de prioridad más bajo se procesan antes que las de número más alto.
- [x] Verdadero
- [ ] Falso
Explicación: Las reglas se evalúan por prioridad (100 a 4096), de menor a mayor número. Cuando el tráfico coincide con una regla, se detiene el procesamiento. Las reglas predeterminadas no se pueden borrar, pero sí anular con reglas de mayor prioridad.
Referencia: https://learn.microsoft.com/azure/virtual-network/network-security-groups-overview

## Pregunta 38
Tema: Describe core infrastructure security services in Azure
Tipo: single
Idioma: es
Quieres que los administradores se conecten por RDP y SSH a las VM desde el portal de Azure, mediante TLS, sin asignar IP públicas a las VM. ¿Qué servicio usas?
- [x] Azure Bastion
- [ ] Azure Firewall
- [ ] VPN Gateway con IP pública en cada VM
- [ ] Azure Front Door
Explicación: Azure Bastion es un servicio PaaS que se despliega en la VNet y entrega conectividad RDP/SSH segura por el navegador, sin exponer puertos de las VM a internet.
Referencia: https://learn.microsoft.com/azure/bastion/bastion-overview

## Pregunta 39
Tema: Describe core infrastructure security services in Azure
Tipo: multiple
Idioma: es
¿Qué tipos de objetos puedes almacenar y administrar de forma segura en Azure Key Vault? (Elige 3)
- [x] Secretos (contraseñas, cadenas de conexión)
- [x] Claves criptográficas
- [x] Certificados TLS/SSL
- [ ] Discos de máquinas virtuales completos
Explicación: Key Vault centraliza secretos, claves y certificados, controla el acceso con Entra ID y registra su uso. Puede usar HSM para proteger las claves.
Referencia: https://learn.microsoft.com/azure/key-vault/general/overview

## Pregunta 40
Tema: Describe core infrastructure security services in Azure
Tipo: single
Idioma: es
¿Cuál es el principal beneficio de segmentar la red con varias VNets y subredes?
- [ ] Eliminar la necesidad de autenticación
- [x] Aislar cargas de trabajo y limitar el movimiento lateral si un recurso se ve comprometido
- [ ] Reducir el costo de almacenamiento
- [ ] Cifrar automáticamente los datos en reposo
Explicación: La segmentación divide la red en zonas controladas (con NSG o firewalls entre ellas). Esto aplica el principio de "asumir vulneración" de Zero Trust al contener un posible ataque.
Referencia: https://learn.microsoft.com/azure/virtual-network/virtual-networks-overview

## Pregunta 41
Tema: Describe security management capabilities of Azure
Tipo: single
Idioma: es
¿Qué es Microsoft Defender for Cloud?
- [ ] Un antivirus solo para equipos Windows
- [x] Una plataforma de protección de aplicaciones nativas en la nube (CNAPP) que combina administración de postura (CSPM) y protección de cargas de trabajo (CWP)
- [ ] Un servicio de copias de seguridad
- [ ] Un proveedor de identidad
Explicación: Defender for Cloud evalúa la postura de seguridad (puntuación de seguridad y recomendaciones) y protege cargas en Azure, entornos híbridos y otras nubes como AWS y GCP.
Referencia: https://learn.microsoft.com/azure/defender-for-cloud/defender-for-cloud-introduction

## Pregunta 42
Tema: Describe security management capabilities of Azure
Tipo: single
Idioma: es
En Defender for Cloud, ¿qué indicador resume en un porcentaje qué tan segura es tu postura según las recomendaciones que has corregido?
- [x] Puntuación de seguridad (secure score)
- [ ] Puntuación de cumplimiento (compliance score)
- [ ] Nivel de riesgo de usuario
- [ ] Índice de preparación
Explicación: La secure score sube a medida que resuelves recomendaciones de seguridad. No confundir con la compliance score de Microsoft Purview Compliance Manager.
Referencia: https://learn.microsoft.com/azure/defender-for-cloud/secure-score-security-controls

## Pregunta 43
Tema: Describe security management capabilities of Azure
Tipo: vf
Idioma: es
Las capacidades básicas de CSPM de Defender for Cloud (foundational CSPM) están disponibles sin costo adicional.
- [x] Verdadero
- [ ] Falso
Explicación: El CSPM fundamental (recomendaciones, secure score, inventario) es gratuito. El plan Defender CSPM es de pago y agrega, por ejemplo, análisis de rutas de ataque y el explorador de seguridad en la nube.
Referencia: https://learn.microsoft.com/azure/defender-for-cloud/concept-cloud-security-posture-management

## Pregunta 44
Tema: Describe security management capabilities of Azure
Tipo: single
Idioma: es
¿Qué estándar de seguridad aplica Defender for Cloud por defecto para generar recomendaciones?
- [ ] ISO 27001
- [x] Microsoft cloud security benchmark (MCSB)
- [ ] PCI DSS
- [ ] NIST 800-53
Explicación: El MCSB es el estándar predeterminado. Se pueden agregar otros estándares regulatorios (ISO, PCI DSS, NIST…) y ver el avance en el panel de cumplimiento normativo.
Referencia: https://learn.microsoft.com/security/benchmark/azure/introduction

## Pregunta 45
Tema: Describe security management capabilities of Azure
Tipo: multiple
Idioma: es
¿Cuáles de estos son planes de protección de cargas de trabajo (CWP) de Defender for Cloud? (Elige 3)
- [x] Defender for Servers
- [x] Defender for Storage
- [x] Defender for Databases / SQL
- [ ] Defender for Office 365
Explicación: Los planes de Defender for Cloud protegen cargas de nube: servidores, storage, bases de datos, contenedores, App Service, Key Vault, etc. Defender for Office 365 pertenece a Defender XDR.
Referencia: https://learn.microsoft.com/azure/defender-for-cloud/defender-for-cloud-introduction

## Pregunta 46
Tema: Describe capabilities of Microsoft Sentinel
Tipo: single
Idioma: es
¿Qué describe mejor el concepto de SOAR?
- [ ] Recopilar y almacenar registros de toda la organización
- [x] Automatizar y orquestar la respuesta a incidentes de seguridad mediante flujos predefinidos
- [ ] Clasificar documentos con etiquetas de confidencialidad
- [ ] Filtrar tráfico de red en el perímetro
Explicación: SIEM recopila, correlaciona y analiza datos de seguridad para detectar amenazas. SOAR toma alertas y ejecuta respuestas automatizadas (playbooks). Microsoft Sentinel ofrece ambos.
Referencia: https://learn.microsoft.com/azure/sentinel/overview

## Pregunta 47
Tema: Describe capabilities of Microsoft Sentinel
Tipo: single
Idioma: es
En Microsoft Sentinel, ¿en qué servicio se basan los playbooks que automatizan respuestas (por ejemplo, bloquear un usuario o abrir un ticket)?
- [ ] Azure Functions
- [x] Azure Logic Apps
- [ ] Azure Automation DSC
- [ ] Power BI
Explicación: Los playbooks de Sentinel son flujos de Azure Logic Apps que se ejecutan desde reglas de automatización o manualmente sobre alertas e incidentes.
Referencia: https://learn.microsoft.com/azure/sentinel/automation/automate-responses-with-playbooks

## Pregunta 48
Tema: Describe capabilities of Microsoft Sentinel
Tipo: single
Idioma: es
¿Qué componente de Microsoft Sentinel se usa para incorporar datos de fuentes como Microsoft 365, Entra ID, firewalls de terceros o AWS?
- [x] Conectores de datos
- [ ] Workbooks
- [ ] Playbooks
- [ ] Notebooks
Explicación: Los conectores de datos ingieren la información. Los workbooks la visualizan, las reglas de análisis detectan amenazas, la búsqueda (hunting) con KQL permite investigar de forma proactiva y los playbooks automatizan la respuesta.
Referencia: https://learn.microsoft.com/azure/sentinel/connect-data-sources

## Pregunta 49
Tema: Describe capabilities of Microsoft Sentinel
Tipo: single
Idioma: es
Un analista quiere buscar proactivamente amenazas que todavía no generaron alertas, usando consultas sobre los datos recopilados. ¿Qué capacidad de Sentinel usa y con qué lenguaje?
- [ ] Workbooks con SQL
- [x] Búsqueda (hunting) con KQL
- [ ] Playbooks con PowerShell
- [ ] Conectores con Python
Explicación: La búsqueda de amenazas (hunting) usa consultas en Kusto Query Language (KQL), basadas por ejemplo en el marco MITRE ATT&CK.
Referencia: https://learn.microsoft.com/azure/sentinel/hunting

## Pregunta 50
Tema: Describe threat protection with Microsoft Defender XDR
Tipo: single
Idioma: es
¿Qué servicio de Defender XDR protege el correo y la colaboración con Safe Links, Safe Attachments y protección contra phishing?
- [x] Microsoft Defender for Office 365
- [ ] Microsoft Defender for Endpoint
- [ ] Microsoft Defender for Identity
- [ ] Microsoft Defender for Cloud Apps
Explicación: Defender for Office 365 protege Exchange Online, Teams, SharePoint y OneDrive: revisa enlaces en el momento del clic (Safe Links), abre adjuntos en un sandbox (Safe Attachments) y ofrece simulación de ataques.
Referencia: https://learn.microsoft.com/defender-office-365/mdo-about

## Pregunta 51
Tema: Describe threat protection with Microsoft Defender XDR
Tipo: single
Idioma: es
Necesitas detección y respuesta en los endpoints (EDR), reducción de la superficie de ataque e investigación automatizada en los notebooks de la empresa. ¿Qué servicio usas?
- [ ] Microsoft Defender for Identity
- [x] Microsoft Defender for Endpoint
- [ ] Microsoft Defender for Cloud Apps
- [ ] Azure Bastion
Explicación: Defender for Endpoint protege dispositivos (Windows, macOS, Linux, iOS, Android) con EDR, reducción de superficie de ataque, protección de próxima generación e investigación y corrección automáticas.
Referencia: https://learn.microsoft.com/defender-endpoint/microsoft-defender-endpoint

## Pregunta 52
Tema: Describe threat protection with Microsoft Defender XDR
Tipo: single
Idioma: es
Quieres descubrir qué aplicaciones SaaS usan los empleados sin aprobación de TI (shadow IT) y controlar las sesiones en ellas. ¿Qué servicio cumple el rol de CASB?
- [ ] Microsoft Defender for Office 365
- [x] Microsoft Defender for Cloud Apps
- [ ] Microsoft Defender for Endpoint
- [ ] Azure Firewall
Explicación: Defender for Cloud Apps es un CASB: descubre aplicaciones en la nube (shadow IT), protege la información dentro de ellas, detecta amenazas y evalúa su cumplimiento.
Referencia: https://learn.microsoft.com/defender-cloud-apps/what-is-defender-for-cloud-apps

## Pregunta 53
Tema: Describe threat protection with Microsoft Defender XDR
Tipo: single
Idioma: es
¿Qué servicio usa sensores en los controladores de dominio de AD DS on-premises para detectar ataques como pass-the-hash, reconocimiento y movimiento lateral?
- [x] Microsoft Defender for Identity
- [ ] Microsoft Entra ID Protection
- [ ] Microsoft Defender for Cloud Apps
- [ ] Microsoft Sentinel
Explicación: Defender for Identity analiza las señales del Active Directory on-premises. Entra ID Protection, en cambio, evalúa riesgos de identidades en la nube (Entra ID).
Referencia: https://learn.microsoft.com/defender-for-identity/what-is

## Pregunta 54
Tema: Describe threat protection with Microsoft Defender XDR
Tipo: single
Idioma: es
¿Qué solución ofrece inventario de software, evaluación continua de vulnerabilidades y configuraciones débiles, y priorización de la corrección según el riesgo en los dispositivos?
- [x] Microsoft Defender Vulnerability Management
- [ ] Microsoft Purview Compliance Manager
- [ ] Azure Key Vault
- [ ] Microsoft Entra ID Governance
Explicación: Defender Vulnerability Management usa los sensores de Defender for Endpoint para descubrir activos, evaluar vulnerabilidades y priorizar la corrección según el contexto de amenazas.
Referencia: https://learn.microsoft.com/defender-vulnerability-management/defender-vulnerability-management

## Pregunta 55
Tema: Describe threat protection with Microsoft Defender XDR
Tipo: single
Idioma: es
Un analista quiere investigar la infraestructura de un actor de amenazas (dominios, IP, certificados) y leer informes sobre sus campañas. ¿Qué solución usa?
- [x] Microsoft Defender Threat Intelligence
- [ ] Microsoft Defender for Storage
- [ ] Azure DDoS Protection
- [ ] Microsoft Purview Audit
Explicación: Microsoft Threat Intelligence (Defender Threat Intelligence y el análisis de amenazas del portal de Defender) entrega información sobre actores, sus herramientas e indicadores de compromiso.
Referencia: https://learn.microsoft.com/defender/threat-intelligence/what-is-microsoft-defender-threat-intelligence-defender-ti

## Pregunta 56
Tema: Describe threat protection with Microsoft Defender XDR
Tipo: vf
Idioma: es
El portal de Microsoft Defender centraliza incidentes y alertas de los distintos servicios de Defender XDR y también permite trabajar con Microsoft Sentinel.
- [x] Verdadero
- [ ] Falso
Explicación: El portal de Microsoft Defender (security.microsoft.com) unifica la investigación y respuesta de Defender XDR, y Sentinel se integra en él como parte de la plataforma unificada de operaciones de seguridad.
Referencia: https://learn.microsoft.com/defender-xdr/microsoft-365-defender-portal

# --- Dominio 4: Soluciones de cumplimiento de Microsoft (20–25 %) ---

## Pregunta 57
Tema: Describe Microsoft Service Trust Portal and privacy principles
Tipo: single
Idioma: es
Un auditor pide los informes SOC 2 e ISO 27001 de los servicios en la nube de Microsoft. ¿Dónde los obtienes?
- [x] Service Trust Portal
- [ ] Microsoft Purview Compliance Manager
- [ ] Portal de Microsoft Defender
- [ ] Azure Advisor
Explicación: El Service Trust Portal publica informes de auditoría independientes, documentación de cumplimiento y recursos de confianza sobre cómo Microsoft protege los datos en sus servicios en la nube.
Referencia: https://learn.microsoft.com/purview/get-started-with-service-trust-portal

## Pregunta 58
Tema: Describe Microsoft Service Trust Portal and privacy principles
Tipo: multiple
Idioma: es
¿Cuáles de estos son principios de privacidad de Microsoft? (Elige 3)
- [x] Control: los clientes controlan su privacidad
- [x] Transparencia: se informa cómo se recopilan y usan los datos
- [x] Sin publicidad basada en el contenido de los datos del cliente
- [ ] Uso de los datos de clientes para entrenar anuncios personalizados
Explicación: Los seis principios son control, transparencia, seguridad, protecciones legales sólidas, sin segmentación basada en contenido y beneficios para el cliente.
Referencia: https://privacy.microsoft.com/

## Pregunta 59
Tema: Describe compliance management capabilities of Microsoft Purview
Tipo: single
Idioma: es
¿Qué herramienta de Microsoft Purview ayuda a evaluar el cumplimiento frente a normativas (por ejemplo GDPR o ISO 27001) mediante evaluaciones y acciones de mejora?
- [ ] Service Trust Portal
- [x] Compliance Manager
- [ ] Content explorer
- [ ] Defender for Cloud Apps
Explicación: Compliance Manager trae plantillas de evaluación por normativa, acciones de mejora con instrucciones y una puntuación de cumplimiento para seguir el avance.
Referencia: https://learn.microsoft.com/purview/compliance-manager

## Pregunta 60
Tema: Describe compliance management capabilities of Microsoft Purview
Tipo: vf
Idioma: es
Una puntuación de cumplimiento (compliance score) alta en Compliance Manager equivale a una certificación oficial de cumplimiento de la normativa.
- [ ] Verdadero
- [x] Falso
Explicación: La compliance score mide el avance en acciones de mejora (las tuyas y las que administra Microsoft) y ayuda a priorizar, pero no garantiza ni certifica el cumplimiento de ninguna norma.
Referencia: https://learn.microsoft.com/purview/compliance-score-calculation

## Pregunta 61
Tema: Describe information protection, data lifecycle management, and data governance capabilities of Microsoft Purview
Tipo: single
Idioma: es
Quieres que un documento marcado como "Confidencial" quede cifrado y con marca de agua, y que la protección lo acompañe aunque se copie a otro lugar. ¿Qué usas?
- [x] Etiquetas de confidencialidad (sensitivity labels)
- [ ] Etiquetas de retención
- [ ] Network Security Groups
- [ ] Revisiones de acceso
Explicación: Las etiquetas de confidencialidad pueden aplicar cifrado, marcas (encabezado, pie, marca de agua) y viajan con el archivo como metadatos persistentes. Se publican a usuarios mediante directivas de etiquetas.
Referencia: https://learn.microsoft.com/purview/sensitivity-labels

## Pregunta 62
Tema: Describe information protection, data lifecycle management, and data governance capabilities of Microsoft Purview
Tipo: single
Idioma: es
Quieres impedir que los usuarios envíen números de tarjetas de crédito por correo o los compartan en Teams con personas externas. ¿Qué solución configuras?
- [ ] Records management
- [x] Prevención de pérdida de datos (DLP)
- [ ] eDiscovery
- [ ] Insider risk management
Explicación: Las directivas DLP detectan información confidencial (por ejemplo, con tipos de información confidencial) en Exchange, Teams, SharePoint, OneDrive y endpoints, y pueden advertir, bloquear o generar alertas.
Referencia: https://learn.microsoft.com/purview/dlp-learn-about-dlp

## Pregunta 63
Tema: Describe information protection, data lifecycle management, and data governance capabilities of Microsoft Purview
Tipo: single
Idioma: es
¿Qué diferencia hay entre Content explorer y Activity explorer en Microsoft Purview?
- [x] Content explorer muestra qué elementos tienen información confidencial o etiquetas; Activity explorer muestra lo que se hizo con ellos (por ejemplo, etiquetas aplicadas o quitadas)
- [ ] Son el mismo informe con nombres distintos
- [ ] Content explorer audita inicios de sesión y Activity explorer clasifica archivos
- [ ] Activity explorer solo funciona para correo
Explicación: Content explorer da una vista del contenido clasificado y su ubicación. Activity explorer muestra el historial de actividades sobre ese contenido, útil para ver cambios de etiquetas o acciones de DLP.
Referencia: https://learn.microsoft.com/purview/data-classification-activity-explorer

## Pregunta 64
Tema: Describe information protection, data lifecycle management, and data governance capabilities of Microsoft Purview
Tipo: single
Idioma: es
¿Qué tecnología de clasificación usa aprendizaje automático, entrenado con ejemplos, para reconocer tipos de documentos como currículums o contratos?
- [ ] Tipos de información confidencial con expresiones regulares
- [x] Clasificadores entrenables (trainable classifiers)
- [ ] Network Security Groups
- [ ] Revisiones de acceso
Explicación: Los tipos de información confidencial detectan patrones (por ejemplo, un RUT o un número de tarjeta). Los clasificadores entrenables reconocen el tipo de contenido a partir de ejemplos.
Referencia: https://learn.microsoft.com/purview/classifier-learn-about

## Pregunta 65
Tema: Describe information protection, data lifecycle management, and data governance capabilities of Microsoft Purview
Tipo: single
Idioma: es
Debes conservar todos los correos de Exchange durante 7 años en toda la organización. ¿Qué es lo más adecuado?
- [x] Una directiva de retención (retention policy) aplicada a la ubicación de Exchange
- [ ] Una etiqueta de confidencialidad
- [ ] Una directiva DLP
- [ ] Una regla de acceso condicional
Explicación: Las directivas de retención se aplican a ubicaciones completas (buzones, sitios). Las etiquetas de retención se aplican a elementos concretos y permiten excepciones o declarar un elemento como registro.
Referencia: https://learn.microsoft.com/purview/retention

## Pregunta 66
Tema: Describe information protection, data lifecycle management, and data governance capabilities of Microsoft Purview
Tipo: single
Idioma: es
Un contrato firmado debe quedar como registro inmutable: no se puede editar ni eliminar mientras dure su período de retención. ¿Qué solución de Purview usas?
- [ ] Data loss prevention
- [x] Records management (etiqueta de retención que declara el elemento como registro)
- [ ] Content explorer
- [ ] Compliance Manager
Explicación: Records management usa etiquetas de retención que marcan el contenido como registro (o registro normativo), lo que restringe su edición y eliminación, y permite revisiones de eliminación con prueba.
Referencia: https://learn.microsoft.com/purview/records-management

## Pregunta 67
Tema: Describe insider risk, eDiscovery, and audit capabilities in Microsoft Purview
Tipo: single
Idioma: es
Te preocupa que empleados que renuncian descarguen información confidencial antes de irse. ¿Qué solución de Purview detecta este riesgo con plantillas de directiva?
- [x] Insider risk management (administración de riesgos internos)
- [ ] eDiscovery
- [ ] Service Trust Portal
- [ ] Microsoft Entra ID Protection
Explicación: Insider risk management correlaciona señales (por ejemplo, la fecha de salida desde RR. HH. y actividades de descarga o copia) usando plantillas como "robo de datos por usuarios que se van", con seudonimización para proteger la privacidad.
Referencia: https://learn.microsoft.com/purview/insider-risk-management

## Pregunta 68
Tema: Describe insider risk, eDiscovery, and audit capabilities in Microsoft Purview
Tipo: single
Idioma: es
El área legal necesita identificar, preservar (retención por litigio) y exportar correos y documentos relacionados con una demanda. ¿Qué solución usa?
- [x] eDiscovery de Microsoft Purview
- [ ] Data loss prevention
- [ ] Audit (Standard)
- [ ] Azure Policy
Explicación: eDiscovery permite crear casos, buscar contenido en Exchange, SharePoint, OneDrive y Teams, aplicar retenciones (holds) para preservarlo y revisarlo o exportarlo.
Referencia: https://learn.microsoft.com/purview/edisc

## Pregunta 69
Tema: Describe insider risk, eDiscovery, and audit capabilities in Microsoft Purview
Tipo: single
Idioma: es
¿Por cuánto tiempo conserva Microsoft Purview Audit (Standard) los registros de auditoría de forma predeterminada?
- [ ] 30 días
- [ ] 90 días
- [x] 180 días
- [ ] 10 años
Explicación: Audit (Standard) conserva los registros 180 días. Audit (Premium) los conserva 1 año por defecto para ciertas cargas, permite directivas de retención personalizadas y hasta 10 años con un complemento, además de eventos de auditoría importantes.
Referencia: https://learn.microsoft.com/purview/audit-solutions-overview
