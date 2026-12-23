# SC-900: 40 preguntas extra — Formato TestMaker
# Preguntas propias basadas en Microsoft Learn (consultado el 23-dic-2026) y en el temario
# del 21-oct-2026. Incluye 11 de Sí / No. Reparto por dominio: 2 / 9 / 17 / 12, para que el
# banco completo (124) quede cerca del peso oficial de cada dominio.

# --- Dominio 1: Conceptos de seguridad, cumplimiento e identidad (10–15 %) ---

## Pregunta 1
Tema: Describe security and compliance concepts
Tipo: single
Idioma: es
Un atacante modifica sin autorización los montos de una base de datos de pagos. Los datos siguen disponibles y no se filtraron. ¿Qué elemento de la tríada CIA se vio afectado?
- [ ] Confidencialidad
- [x] Integridad
- [ ] Disponibilidad
- [ ] Autenticidad
Explicación: La integridad busca que los datos sean correctos y no se alteren sin autorización. La confidencialidad trata de quién puede verlos y la disponibilidad, de que estén accesibles cuando se necesitan. La autenticidad no es parte de la tríada.
Referencia: https://learn.microsoft.com/training/modules/describe-security-concepts-methodologies/3-describe-defense-depth

## Pregunta 2
Tema: Define identity concepts
Tipo: si_no
Idioma: es
Para cada afirmación sobre autenticación, autorización y federación, selecciona Sí si es verdadera o No si es falsa.
- [Sí] La autorización determina qué puede hacer una identidad que ya fue autenticada.
  > Autenticar es comprobar quién eres; autorizar es decidir a qué tienes acceso.
- [No] Mostrar un mensaje de "acceso denegado" a un usuario que inició sesión correctamente indica una falla de autenticación.
  > Si ya inició sesión, la autenticación funcionó. Lo que falta es autorización sobre ese recurso.
- [Sí] Con la federación, un usuario puede acceder a recursos de otra organización con las credenciales de su propio proveedor de identidad.
  > Funciona gracias a una relación de confianza entre los dominios o proveedores de identidad.
Referencia: https://learn.microsoft.com/credentials/certifications/resources/study-guides/sc-900

# --- Dominio 2: Microsoft Entra (25–30 %) ---

## Pregunta 3
Tema: Describe function and identity types of Microsoft Entra ID
Tipo: single
Idioma: es
Una empresa con identidad híbrida exige que la contraseña se valide directamente contra su Active Directory local, sin guardar hashes de contraseñas en la nube y sin montar servidores de federación. ¿Qué método elige?
- [ ] Sincronización de hash de contraseña (PHS)
- [ ] Federación con AD FS
- [x] Autenticación transferida (pass-through authentication)
- [ ] Autenticación basada en certificados
Explicación: La autenticación transferida usa agentes ligeros en servidores locales que validan la contraseña directamente con Active Directory. PHS guarda un hash en la nube y AD FS requiere bastante más infraestructura.
Referencia: https://learn.microsoft.com/entra/identity/hybrid/connect/choose-ad-authn

## Pregunta 4
Tema: Describe function and identity types of Microsoft Entra ID
Tipo: si_no
Idioma: es
Para cada afirmación sobre identidades de carga de trabajo (workload identities), selecciona Sí si es verdadera o No si es falsa.
- [Sí] Una entidad de servicio (service principal) es la representación local de una aplicación en un inquilino (tenant) específico.
  > El objeto de aplicación es la definición global; la entidad de servicio es su instancia en cada inquilino.
- [Sí] Una identidad administrada es un tipo especial de entidad de servicio.
  > Evita que los desarrolladores tengan que administrar credenciales.
- [No] Las identidades de dispositivo se clasifican como identidades humanas.
  > Dispositivos y cargas de trabajo forman el grupo de identidades de máquina (no humanas).
Referencia: https://learn.microsoft.com/entra/workload-id/workload-identities-overview

## Pregunta 5
Tema: Describe function and identity types of Microsoft Entra ID
Tipo: single
Idioma: es
Una empresa sin Active Directory local entrega notebooks con Windows 11 que son propiedad de la organización. Los usuarios inician sesión en el equipo con su cuenta de trabajo. ¿Qué tipo de identidad de dispositivo corresponde?
- [x] Microsoft Entra joined
- [ ] Microsoft Entra hybrid joined
- [ ] Microsoft Entra registered
- [ ] Unido a un dominio de AD DS
Explicación: Entra joined es para equipos de la organización unidos solo a Microsoft Entra ID. Hybrid joined requiere además un dominio local, y registered se usa sobre todo con dispositivos personales (BYOD).
Referencia: https://learn.microsoft.com/entra/identity/devices/overview

## Pregunta 6
Tema: Describe authentication capabilities of Microsoft Entra ID
Tipo: multiple
Idioma: es
Una directiva de acceso condicional exige la intensidad de autenticación "MFA resistente a la suplantación de identidad (phishing)". ¿Qué métodos la cumplen? (Elige 2)
- [ ] Contraseña más un código por SMS
- [x] Llave de seguridad FIDO2
- [ ] Notificación push de Microsoft Authenticator
- [x] Windows Hello para empresas
- [ ] Contraseña más una llamada telefónica
Explicación: Esta intensidad integrada admite Windows Hello para empresas o credencial de plataforma, llaves FIDO2 y autenticación basada en certificados multifactor. Los SMS, las llamadas y las notificaciones push cumplen con MFA, pero no son resistentes al phishing.
Referencia: https://learn.microsoft.com/entra/identity/authentication/concept-authentication-strengths

## Pregunta 7
Tema: Describe authentication capabilities of Microsoft Entra ID
Tipo: single
Idioma: es
En un entorno híbrido, quieres que la contraseña que un usuario restablece con SSPR en la nube también se actualice en Active Directory local. ¿Qué característica habilitas?
- [ ] Inicio de sesión único de conexión directa (Seamless SSO)
- [ ] Protección de contraseñas de Microsoft Entra
- [x] Escritura diferida de contraseñas (password writeback)
- [ ] Bloqueo inteligente (smart lockout)
Explicación: Con la escritura diferida, la nueva contraseña se guarda en Microsoft Entra ID y se escribe de vuelta en Active Directory. Sin ella, el cambio no llega al directorio local.
Referencia: https://learn.microsoft.com/entra/identity/authentication/concept-sspr-howitworks

## Pregunta 8
Tema: Describe access management capabilities of Microsoft Entra ID
Tipo: si_no
Idioma: es
Para cada afirmación sobre roles de Azure y roles de Microsoft Entra, selecciona Sí si es verdadera o No si es falsa.
- [Sí] Los roles de Microsoft Entra controlan el acceso a recursos como usuarios, grupos y dominios.
  > Los roles de Azure, en cambio, controlan recursos de Azure, como máquinas virtuales y almacenamiento.
- [No] De forma predeterminada, un administrador global puede administrar todas las máquinas virtuales de las suscripciones de Azure.
  > Los dos sistemas de roles están separados. El administrador global debe elevar su acceso para obtener un rol sobre las suscripciones.
- [Sí] Tanto Azure RBAC como Microsoft Entra ID permiten crear roles personalizados.
  > Ambos sistemas admiten roles integrados y personalizados.
Referencia: https://learn.microsoft.com/azure/role-based-access-control/rbac-and-directory-admin-roles

## Pregunta 9
Tema: Describe access management capabilities of Microsoft Entra ID
Tipo: single
Idioma: es
Quieres bloquear los inicios de sesión que provengan de países donde tu empresa no opera. ¿Qué configuras?
- [ ] Una revisión de acceso para los usuarios externos
- [x] Una directiva de acceso condicional con una condición de ubicación
- [ ] Un rol personalizado de Microsoft Entra
- [ ] Una directiva de protección de contraseñas
Explicación: El acceso condicional puede usar la ubicación de red como señal, incluidos países o regiones, y responder bloqueando el acceso.
Referencia: https://learn.microsoft.com/entra/identity/conditional-access/overview

## Pregunta 10
Tema: Describe identity protection and governance capabilities of Microsoft Entra
Tipo: single
Idioma: es
Quieres que, cuando Microsoft Entra ID Protection determine que una cuenta tiene riesgo de usuario alto, la persona deba hacer MFA y cambiar su contraseña antes de continuar. ¿Qué implementas?
- [ ] Una asignación elegible en Privileged Identity Management
- [ ] Un paquete de acceso en la administración de derechos
- [ ] Los valores predeterminados de seguridad
- [x] Una directiva de acceso condicional basada en el riesgo de usuario
Explicación: ID Protection entrega el nivel de riesgo y el acceso condicional aplica el control. Con el cambio seguro de contraseña, el usuario corrige el riesgo por sí mismo. Requiere Microsoft Entra ID P2.
Referencia: https://learn.microsoft.com/entra/id-protection/concept-identity-protection-policies

## Pregunta 11
Tema: Describe identity protection and governance capabilities of Microsoft Entra
Tipo: si_no
Idioma: es
Para cada afirmación sobre las revisiones de acceso de Microsoft Entra, selecciona Sí si es verdadera o No si es falsa.
- [Sí] Se puede pedir a los propios usuarios que revisen si todavía necesitan su acceso.
  > Es la autorrevisión. También pueden revisar los propietarios del grupo o revisores designados.
- [No] Las revisiones de acceso no se pueden aplicar a usuarios invitados.
  > Se pueden crear revisiones solo para invitados, tanto en grupos como en aplicaciones.
- [Sí] Una revisión se puede programar para que se repita, por ejemplo, cada trimestre.
  > Admite frecuencia semanal, mensual, trimestral o anual, entre otras.
Referencia: https://learn.microsoft.com/entra/id-governance/access-reviews-overview

# --- Dominio 3: Soluciones de seguridad de Microsoft (35–40 %) ---

## Pregunta 12
Tema: Describe core infrastructure security services in Azure
Tipo: single
Idioma: es
Una pyme tiene 3 direcciones IP públicas y quiere protección DDoS con ajuste a su tráfico, pagando por cada IP protegida. No necesita soporte de respuesta rápida ni protección de costos. ¿Qué opción le conviene?
- [ ] DDoS Network Protection
- [x] DDoS IP Protection
- [ ] Protección de infraestructura de Azure (gratuita)
- [ ] Azure Firewall Premium
Explicación: IP Protection se cobra por IP y conviene con pocas direcciones. Network Protection tiene un costo fijo por plan (hasta 100 IP) y agrega respuesta rápida, protección de costos y descuento en WAF. La protección de infraestructura es gratuita, pero no se ajusta a tu aplicación.
Referencia: https://learn.microsoft.com/azure/ddos-protection/ddos-protection-sku-comparison

## Pregunta 13
Tema: Describe core infrastructure security services in Azure
Tipo: si_no
Idioma: es
Para cada afirmación sobre Azure Key Vault, selecciona Sí si es verdadera o No si es falsa.
- [Sí] Con la eliminación temporal (soft delete), un secreto borrado se puede recuperar durante el período de retención.
  > El período es configurable entre 7 y 90 días; el valor predeterminado es 90.
- [Sí] La autenticación para acceder a un almacén de claves se realiza con Microsoft Entra ID.
  > La autorización se hace con Azure RBAC o con directivas de acceso de Key Vault.
- [No] Con la protección de purga activada, un administrador puede eliminar definitivamente un almacén antes de que termine la retención.
  > Nadie puede saltarse la protección de purga, ni siquiera Microsoft.
Referencia: https://learn.microsoft.com/azure/key-vault/general/soft-delete-overview

## Pregunta 14
Tema: Describe core infrastructure security services in Azure
Tipo: single
Idioma: es
Creas un grupo de seguridad de red (NSG) sin agregar reglas propias y lo asocias a una subred. ¿Qué ocurre con el tráfico entrante desde Internet hacia las máquinas virtuales?
- [ ] Se permite todo, porque un NSG sin reglas no filtra
- [ ] Se permite solo en los puertos 80 y 443
- [x] Se deniega por una regla predeterminada
- [ ] Se permite solo si proviene de una red de Microsoft
Explicación: Todo NSG incluye reglas predeterminadas. La regla DenyAllInBound (prioridad 65500) deniega el tráfico entrante que no venga de la red virtual ni del equilibrador de carga de Azure. El tráfico saliente hacia Internet sí está permitido por defecto.
Referencia: https://learn.microsoft.com/azure/virtual-network/network-security-groups-overview

## Pregunta 15
Tema: Describe core infrastructure security services in Azure
Tipo: single
Idioma: es
Necesitas un firewall administrado que descifre e inspeccione el tráfico TLS saliente y que tenga un sistema de detección y prevención de intrusiones (IDPS). ¿Qué eliges?
- [ ] Azure Firewall Basic
- [ ] Azure Firewall Standard
- [x] Azure Firewall Premium
- [ ] Un grupo de seguridad de red (NSG)
Explicación: La inspección TLS y el IDPS solo están en la SKU Premium. Standard ofrece filtrado con inteligencia de amenazas y categorías web, y un NSG solo filtra por IP, puerto y protocolo.
Referencia: https://learn.microsoft.com/azure/firewall/features-by-sku

## Pregunta 16
Tema: Describe core infrastructure security services in Azure
Tipo: single
Idioma: es
Acabas de implementar un Web Application Firewall y quieres ver qué solicitudes coinciden con las reglas, sin bloquear a ningún usuario mientras lo ajustas. ¿Qué modo usas?
- [x] Detección
- [ ] Prevención
- [ ] Cuarentena
- [ ] Aislamiento
Explicación: En modo Detección, el WAF registra las coincidencias pero no bloquea. Después del ajuste se cambia a Prevención, que bloquea y registra. Los otros dos no son modos del WAF.
Referencia: https://learn.microsoft.com/azure/web-application-firewall/ag/ag-overview

## Pregunta 17
Tema: Describe security management capabilities of Azure
Tipo: single
Idioma: es
Quieres visualizar cómo un atacante podría encadenar varias debilidades de tu nube hasta llegar a un recurso crítico. ¿Qué necesitas en Microsoft Defender for Cloud?
- [ ] El plan gratuito Foundational CSPM
- [x] El plan Defender CSPM, con análisis de rutas de ataque
- [ ] El plan Defender for Storage
- [ ] Solo la puntuación de seguridad (secure score)
Explicación: El análisis de rutas de ataque es una función avanzada del plan de pago Defender CSPM. El plan gratuito incluye recomendaciones, inventario y puntuación de seguridad.
Referencia: https://learn.microsoft.com/azure/defender-for-cloud/concept-cloud-security-posture-management

## Pregunta 18
Tema: Describe security management capabilities of Azure
Tipo: single
Idioma: es
Quieres que los puertos RDP y SSH de las máquinas virtuales permanezcan cerrados y se abran solo cuando alguien lo solicite, por un tiempo limitado. ¿Qué capacidad de Defender for Cloud usas?
- [ ] Inventario de recursos
- [ ] Estándares de seguridad personalizados
- [ ] Análisis de rutas de ataque
- [x] Acceso Just-In-Time a máquinas
Explicación: El acceso JIT, incluido en Defender for Servers Plan 2, bloquea los puertos de administración y los abre a pedido por el tiempo definido. No lo confundas con PIM, que entrega roles por tiempo limitado.
Referencia: https://learn.microsoft.com/azure/defender-for-cloud/just-in-time-access-overview

## Pregunta 19
Tema: Describe security management capabilities of Azure
Tipo: si_no
Idioma: es
Para cada afirmación sobre estándares y recomendaciones en Defender for Cloud, selecciona Sí si es verdadera o No si es falsa.
- [Sí] Las recomendaciones surgen de evaluar los recursos frente a los estándares de seguridad asignados.
  > Cada recomendación indica qué corregir para mejorar la postura.
- [No] Solo se pueden usar los estándares que trae Microsoft; no es posible crear estándares propios.
  > Se pueden crear estándares personalizados y asignarles recomendaciones.
- [Sí] Los planes de protección de cargas de trabajo pueden generar alertas ante amenazas en servidores, contenedores o bases de datos.
  > CSPM se enfoca en la configuración; la protección de cargas de trabajo (CWP) detecta amenazas.
Referencia: https://learn.microsoft.com/azure/defender-for-cloud/create-custom-recommendations

## Pregunta 20
Tema: Describe security management capabilities of Azure
Tipo: single
Idioma: es
Quieres proteger servidores de tu centro de datos local con todas las funciones de Defender for Servers. ¿Qué servicio recomienda Microsoft para incorporarlos?
- [ ] Azure Bastion
- [x] Azure Arc
- [ ] Azure Migrate
- [ ] Azure ExpressRoute
Explicación: Al incorporar las máquinas locales como servidores habilitados para Azure Arc, se pueden aprovechar todas las funciones del plan. También es la vía recomendada para máquinas de AWS y GCP.
Referencia: https://learn.microsoft.com/azure/defender-for-cloud/plan-defender-for-servers-select-plan

## Pregunta 21
Tema: Describe capabilities of Microsoft Sentinel
Tipo: single
Idioma: es
¿Cuál de estas descripciones corresponde a un sistema SIEM?
- [ ] Un servicio que cifra los datos de los registros antes de archivarlos
- [ ] Un conjunto de flujos que bloquea cuentas en forma automática
- [x] Una herramienta que recopila datos de toda la organización, los correlaciona y genera alertas
- [ ] Un agente que elimina malware en los equipos de los usuarios
Explicación: SIEM es administración de eventos e información de seguridad: recopilar, analizar, correlacionar y alertar. La automatización de respuestas corresponde a SOAR, y la protección de equipos, a un EDR.
Referencia: https://learn.microsoft.com/azure/sentinel/overview

## Pregunta 22
Tema: Describe capabilities of Microsoft Sentinel
Tipo: single
Idioma: es
Ya conectaste tus orígenes de datos a Microsoft Sentinel. ¿Qué componente revisa esos datos para detectar amenazas y crear alertas e incidentes?
- [x] Reglas de análisis (analytics rules)
- [ ] Libros (workbooks)
- [ ] Listas de seguimiento (watchlists)
- [ ] Conectores de datos
Explicación: Las reglas de análisis detectan patrones y agrupan alertas en incidentes. Los libros visualizan datos, las listas de seguimiento aportan datos propios para correlacionar y los conectores solo ingieren información.
Referencia: https://learn.microsoft.com/azure/sentinel/overview

## Pregunta 23
Tema: Describe capabilities of Microsoft Sentinel
Tipo: single
Idioma: es
La gerencia pide un panel visual e interactivo con las tendencias de inicios de sesión sospechosos registradas en Microsoft Sentinel. ¿Qué usas?
- [ ] Cuadernos de estrategias (playbooks)
- [ ] Reglas de automatización
- [ ] Consultas de búsqueda (hunting)
- [x] Libros (workbooks)
Explicación: Los libros crean informes visuales interactivos a partir de los datos y hay plantillas listas para usar. Los cuadernos de estrategias automatizan respuestas.
Referencia: https://learn.microsoft.com/azure/sentinel/overview

## Pregunta 24
Tema: Describe capabilities of Microsoft Sentinel
Tipo: si_no
Idioma: es
Para cada afirmación sobre Microsoft Sentinel, selecciona Sí si es verdadera o No si es falsa.
- [No] Para usar Microsoft Sentinel en el portal de Microsoft Defender se necesita una licencia E5.
  > Está disponible en ese portal para clientes con o sin Defender XDR o licencia E5.
- [Sí] Un incidente puede agrupar varias alertas relacionadas.
  > Así el equipo investiga un caso completo en vez de muchas alertas sueltas.
- [Sí] Sentinel permite ver la cobertura de detección según las tácticas y técnicas de MITRE ATT&CK.
  > Ayuda a identificar qué técnicas de ataque no están cubiertas por reglas activas.
Referencia: https://learn.microsoft.com/azure/sentinel/sentinel-overview

## Pregunta 25
Tema: Describe threat protection with Microsoft Defender XDR
Tipo: single
Idioma: es
Quieres enviar correos de phishing simulados a los empleados y asignar capacitación a quienes caigan. ¿Qué necesitas?
- [ ] Microsoft Defender for Office 365 Plan 1
- [x] Microsoft Defender for Office 365 Plan 2
- [ ] Microsoft Defender for Identity
- [ ] Microsoft Defender for Cloud Apps
Explicación: El entrenamiento de simulación de ataques es parte del Plan 2, junto con Threat Explorer y la investigación y respuesta automatizadas. El Plan 1 incluye Safe Links, Safe Attachments y antiphishing.
Referencia: https://learn.microsoft.com/defender-office-365/mdo-about

## Pregunta 26
Tema: Describe threat protection with Microsoft Defender XDR
Tipo: si_no
Idioma: es
Para cada afirmación sobre Microsoft Defender for Endpoint, selecciona Sí si es verdadera o No si es falsa.
- [No] Solo protege dispositivos con Windows.
  > También admite macOS, Linux, Android e iOS.
- [Sí] Las reglas de reducción de la superficie de ataque limitan comportamientos de software que suelen aprovechar los atacantes.
  > Por ejemplo, impedir que las aplicaciones de Office creen procesos secundarios.
- [Sí] Puede enviar señales a Defender XDR para relacionar un ataque en un equipo con alertas de correo o identidad.
  > Así se ve la cadena completa, desde el correo de phishing hasta el movimiento lateral.
Referencia: https://learn.microsoft.com/defender-endpoint/microsoft-defender-endpoint

## Pregunta 27
Tema: Describe threat protection with Microsoft Defender XDR
Tipo: single
Idioma: es
En el portal de Microsoft Defender quieres medir la postura de seguridad de las identidades, dispositivos y aplicaciones de Microsoft 365, y ver acciones recomendadas para mejorarla. ¿Qué consultas?
- [ ] La puntuación de cumplimiento de Compliance Manager
- [ ] Service Trust Portal
- [x] Microsoft Secure Score
- [ ] El explorador de actividades de Microsoft Purview
Explicación: Microsoft Secure Score mide la postura de seguridad y sube al aplicar las acciones recomendadas. La puntuación de cumplimiento es otra métrica: mide el avance frente a normativas.
Referencia: https://learn.microsoft.com/defender-xdr/microsoft-secure-score

## Pregunta 28
Tema: Describe threat protection with Microsoft Defender XDR
Tipo: single
Idioma: es
Durante un ataque de ransomware en curso, Microsoft Defender XDR correlaciona señales de alta confianza y contiene por sí solo el equipo y la cuenta comprometidos. ¿Cómo se llama esta capacidad?
- [ ] Búsqueda avanzada de amenazas (advanced hunting)
- [ ] Análisis de amenazas (threat analytics)
- [ ] Administración de vulnerabilidades
- [x] Interrupción automática de ataques (automatic attack disruption)
Explicación: La interrupción automática aplica acciones de contención mientras el ataque ocurre, para limitar el movimiento lateral. La búsqueda avanzada consiste en consultas que hace un analista.
Referencia: https://learn.microsoft.com/defender-xdr/microsoft-365-defender

# --- Dominio 4: Soluciones de cumplimiento de Microsoft (20–25 %) ---

## Pregunta 29
Tema: Describe Microsoft Service Trust Portal and privacy principles
Tipo: single
Idioma: es
Quieres recibir un correo cada vez que Microsoft actualice ciertos informes de auditoría de Service Trust Portal. ¿Qué haces?
- [x] Los guardas en Mi biblioteca (My Library) y configuras las notificaciones
- [ ] Creas una directiva de alertas en Compliance Manager
- [ ] Creas una regla de automatización en Microsoft Sentinel
- [ ] Los descargas y les aplicas una etiqueta de retención
Explicación: Mi biblioteca reúne los documentos que te interesan y permite recibir avisos por correo cuando se actualizan.
Referencia: https://learn.microsoft.com/compliance/assurance/stp-get-started

## Pregunta 30
Tema: Describe Microsoft Service Trust Portal and privacy principles
Tipo: si_no
Idioma: es
Para cada afirmación sobre el enfoque de privacidad de Microsoft para clientes comerciales, selecciona Sí si es verdadera o No si es falsa.
- [Sí] El cliente controla sus datos.
  > Es uno de los principios base, junto con saber dónde están los datos y cómo se usan.
- [No] Microsoft usa el contenido de los datos del cliente para mostrar publicidad.
  > Los datos no se usan para publicidad, perfiles de usuario ni investigación de mercado.
- [Sí] Microsoft se compromete a proteger los datos en reposo y en tránsito.
  > También se compromete a defenderlos frente al acceso de terceros.
Referencia: https://learn.microsoft.com/compliance/assurance/assurance-privacy

## Pregunta 31
Tema: Describe compliance management capabilities of Microsoft Purview
Tipo: single
Idioma: es
Un administrador de cumplimiento debe configurar etiquetas de confidencialidad, directivas DLP y casos de eDiscovery. ¿Desde dónde lo hace?
- [ ] Centro de administración de Microsoft Entra
- [ ] Portal de Microsoft Defender
- [x] Portal de Microsoft Purview
- [ ] Service Trust Portal
Explicación: El portal de Microsoft Purview reúne las soluciones de seguridad de datos, gobernanza y cumplimiento. Service Trust Portal solo publica informes y documentos.
Referencia: https://learn.microsoft.com/purview/purview-where-to-start

## Pregunta 32
Tema: Describe compliance management capabilities of Microsoft Purview
Tipo: multiple
Idioma: es
¿Qué tipos de controles registra Microsoft Purview Compliance Manager? (Elige 3)
- [x] Controles administrados por Microsoft
- [ ] Controles administrados por auditores externos
- [x] Controles administrados por tu organización
- [x] Controles compartidos
- [ ] Controles administrados por el regulador
Explicación: Un control es un requisito de una regulación, norma o directiva. Compliance Manager distingue los que implementa Microsoft, los tuyos y los compartidos, en línea con el modelo de responsabilidad compartida.
Referencia: https://learn.microsoft.com/purview/compliance-manager

## Pregunta 33
Tema: Describe compliance management capabilities of Microsoft Purview
Tipo: single
Idioma: es
La primera vez que abres Compliance Manager ya aparece una puntuación de cumplimiento. ¿En qué se basa?
- [ ] En el promedio de las organizaciones de tu mismo sector
- [ ] En los resultados de tu última auditoría externa
- [ ] En la puntuación de Microsoft Secure Score
- [x] En la línea base de protección de datos de Microsoft 365
Explicación: La puntuación inicial se calcula con la evaluación predeterminada de línea base de protección de datos, que toma elementos de NIST CSF, ISO, FedRAMP y GDPR.
Referencia: https://learn.microsoft.com/purview/compliance-manager-scoring

## Pregunta 34
Tema: Describe compliance management capabilities of Microsoft Purview
Tipo: si_no
Idioma: es
Para cada afirmación sobre la puntuación de cumplimiento, selecciona Sí si es verdadera o No si es falsa.
- [No] Las acciones que administra Microsoft no cuentan para tu puntuación.
  > Los puntos de las acciones de Microsoft también suman.
- [Sí] Una acción preventiva obligatoria vale más puntos que una de detección obligatoria.
  > Las preventivas obligatorias valen 27 puntos; las de detección obligatorias, 3.
- [Sí] La puntuación ayuda a priorizar qué acciones de mejora hacer primero.
  > Cada acción pesa distinto según el riesgo que reduce.
Referencia: https://learn.microsoft.com/purview/compliance-manager-scoring

## Pregunta 35
Tema: Describe information protection, data lifecycle management, and data governance capabilities of Microsoft Purview
Tipo: single
Idioma: es
Creaste varias etiquetas de confidencialidad, pero los usuarios no las ven en Word ni en Outlook. ¿Qué falta?
- [ ] Crear una directiva de retención
- [ ] Activar Audit (Premium)
- [x] Publicarlas con una directiva de etiquetas
- [ ] Entrenar un clasificador
Explicación: Las etiquetas se ponen a disposición de usuarios y grupos mediante una directiva de etiquetas. Ahí también se define la etiqueta predeterminada, el etiquetado obligatorio y si se pide justificar un cambio.
Referencia: https://learn.microsoft.com/purview/sensitivity-labels

## Pregunta 36
Tema: Describe information protection, data lifecycle management, and data governance capabilities of Microsoft Purview
Tipo: si_no
Idioma: es
Para cada afirmación sobre retención en Microsoft Purview, selecciona Sí si es verdadera o No si es falsa.
- [Sí] Una directiva de retención asigna la misma configuración a todo el contenido de un sitio o buzón.
  > Cuando se necesita una configuración distinta por elemento, se usan etiquetas de retención.
- [No] Un documento puede tener varias etiquetas de retención aplicadas al mismo tiempo.
  > Un elemento solo puede tener una etiqueta de retención a la vez, aunque sí puede estar sujeto a varias directivas.
- [Sí] Si una configuración exige conservar un elemento y otra eliminarlo, prevalece la conservación.
  > Es el primer principio de retención: conservar gana sobre eliminar.
Referencia: https://learn.microsoft.com/purview/retention

## Pregunta 37
Tema: Describe information protection, data lifecycle management, and data governance capabilities of Microsoft Purview
Tipo: single
Idioma: es
Quieres que Purview reconozca automáticamente números de tarjeta de crédito y de cuentas bancarias en documentos, según su formato. ¿Qué usas?
- [ ] Clasificadores entrenables
- [x] Tipos de información confidencial
- [ ] Etiquetas de retención
- [ ] Explorador de actividades
Explicación: Los tipos de información confidencial detectan datos por patrones, como un formato numérico o palabras clave cercanas. Los clasificadores entrenables sirven para contenido que se reconoce por lo que es, como un contrato, y no por un patrón.
Referencia: https://learn.microsoft.com/purview/sit-sensitive-information-type-learn-about

## Pregunta 38
Tema: Describe insider risk, eDiscovery, and audit capabilities in Microsoft Purview
Tipo: single
Idioma: es
En un caso de Insider Risk Management se detecta una posible fuga de datos que requiere revisión legal. ¿Hacia qué solución de Purview se puede escalar el caso?
- [ ] Compliance Manager
- [ ] Records management
- [ ] Prevención de pérdida de datos (DLP)
- [x] eDiscovery
Explicación: Los casos de riesgo interno se pueden escalar a eDiscovery para preservar, revisar y exportar el contenido relacionado con la investigación.
Referencia: https://learn.microsoft.com/purview/insider-risk-management

## Pregunta 39
Tema: Describe insider risk, eDiscovery, and audit capabilities in Microsoft Purview
Tipo: single
Idioma: es
Debes poder investigar accesos a buzones de Exchange ocurridos hace 10 meses, usando la retención predeterminada del registro de auditoría. ¿Qué necesitan los usuarios?
- [ ] Audit (Standard)
- [x] Audit (Premium)
- [ ] Una directiva de DLP para Exchange
- [ ] Una etiqueta de confidencialidad
Explicación: Audit (Premium) conserva por un año los registros de Exchange, SharePoint, OneDrive y Microsoft Entra, y se puede ampliar hasta 10 años. Audit (Standard) los conserva 180 días.
Referencia: https://learn.microsoft.com/purview/audit-log-retention-policies

## Pregunta 40
Tema: Describe insider risk, eDiscovery, and audit capabilities in Microsoft Purview
Tipo: multiple
Idioma: es
¿Qué acciones puedes realizar en un caso de eDiscovery de Microsoft Purview? (Elige 2)
- [x] Retener el contenido de buzones y sitios para que no se pierda
- [ ] Bloquear en tiempo real el envío de correos con datos sensibles
- [x] Buscar y exportar contenido relacionado con la investigación
- [ ] Asignar una puntuación de cumplimiento a cada usuario
Explicación: eDiscovery sirve para identificar, retener y exportar contenido que puede usarse como evidencia. Bloquear envíos es función de DLP, y la puntuación de cumplimiento es de Compliance Manager y no se asigna por usuario.
Referencia: https://learn.microsoft.com/purview/edisc
