# SC-900: preguntas Sí / No — Formato TestMaker
# 15 preguntas propias (45 afirmaciones, 1 punto cada una) basadas en Microsoft Learn
# (consultado el 23-dic-2026) y en el temario del 21-oct-2026.
# Reparto según el peso de cada dominio: 2 / 4 / 6 / 3.

# --- Dominio 1: Conceptos de seguridad, cumplimiento e identidad (10–15 %) ---

## Pregunta 1
Tema: Describe security and compliance concepts
Tipo: si_no
Idioma: es
Para cada afirmación sobre Zero Trust, selecciona Sí si es verdadera o No si es falsa.
- [No] Un usuario conectado a la red corporativa se considera de confianza y no necesita verificación.
  > Zero Trust no confía por la ubicación: cada solicitud se verifica como si viniera de una red no controlada.
- [Sí] El acceso Just-In-Time y Just-Enough-Access corresponde al principio de privilegio mínimo.
  > JIT/JEA limita el acceso a lo necesario y solo por el tiempo necesario.
- [Sí] Segmentar el acceso para reducir el radio de impacto corresponde al principio de asumir la vulneración.
  > Se diseña suponiendo que un atacante ya pudo entrar. La documentación reciente también llama a este principio "assume compromise" (antes "assume breach").
Referencia: https://learn.microsoft.com/security/zero-trust/zero-trust-overview

## Pregunta 2
Tema: Describe security and compliance concepts
Tipo: si_no
Idioma: es
Para cada afirmación sobre cifrado y hash, selecciona Sí si es verdadera o No si es falsa.
- [Sí] El cifrado simétrico usa la misma clave para cifrar y descifrar.
  > Por eso el desafío es compartir esa clave de forma segura.
- [No] En el cifrado asimétrico, lo que se cifra con la clave pública se descifra con esa misma clave pública.
  > Se descifra solo con la clave privada correspondiente.
- [No] Un hash se puede descifrar si se tiene la clave correcta.
  > El hash es de un solo sentido: no usa una clave para volver al texto original. Sirve, por ejemplo, para comprobar la integridad.
Referencia: https://learn.microsoft.com/dotnet/standard/security/cryptographic-services

# --- Dominio 2: Microsoft Entra (25–30 %) ---

## Pregunta 3
Tema: Describe function and identity types of Microsoft Entra ID
Tipo: si_no
Idioma: es
Para cada afirmación sobre identidades administradas (managed identities), selecciona Sí si es verdadera o No si es falsa.
- [Sí] Una identidad asignada por el sistema se elimina cuando se elimina el recurso de Azure al que pertenece.
  > Comparte el ciclo de vida del recurso con el que se creó.
- [No] Una misma identidad asignada por el sistema se puede compartir entre varias máquinas virtuales.
  > Solo puede asociarse a un recurso. Para compartirla se usa una asignada por el usuario.
- [Sí] Con una identidad administrada, el desarrollador no necesita guardar credenciales en el código.
  > Azure administra la identidad y la aplicación pide tokens a Microsoft Entra ID.
Referencia: https://learn.microsoft.com/entra/identity/managed-identities-azure-resources/overview

## Pregunta 4
Tema: Describe authentication capabilities of Microsoft Entra ID
Tipo: si_no
Idioma: es
Para cada afirmación sobre métodos de autenticación, selecciona Sí si es verdadera o No si es falsa.
- [No] Usar una contraseña y además un PIN memorizado cumple con la autenticación multifactor.
  > Ambos son algo que sabes. MFA exige factores de distinto tipo: algo que sabes, algo que tienes o algo que eres.
- [Sí] Windows Hello para empresas permite iniciar sesión con un gesto biométrico o un PIN vinculado al dispositivo.
  > Combina algo que tienes (el dispositivo, que guarda la clave) con algo que eres o sabes.
- [No] Una llave de seguridad FIDO2 sirve como método para el autoservicio de restablecimiento de contraseña (SSPR).
  > Las passkeys (FIDO2) sirven para iniciar sesión y para MFA, pero no figuran como método de SSPR.
Referencia: https://learn.microsoft.com/entra/identity/authentication/overview-authentication

## Pregunta 5
Tema: Describe access management capabilities of Microsoft Entra ID
Tipo: si_no
Idioma: es
Para cada afirmación sobre el acceso condicional de Microsoft Entra, selecciona Sí si es verdadera o No si es falsa.
- [No] Las directivas de acceso condicional se aplican antes de completar el primer factor de autenticación.
  > Se aplican después del primer factor, por lo que no son la primera línea de defensa contra ataques de denegación de servicio.
- [Sí] Una directiva puede exigir que el dispositivo esté marcado como compatible (compliant).
  > Es uno de los controles de concesión, junto con exigir MFA, entre otros.
- [Sí] Si a un usuario se le aplican varias directivas, debe cumplirlas todas.
  > Por ejemplo, si una exige MFA y otra un dispositivo compatible, necesita ambas cosas.
Referencia: https://learn.microsoft.com/entra/identity/conditional-access/overview

## Pregunta 6
Tema: Describe identity protection and governance capabilities of Microsoft Entra
Tipo: si_no
Idioma: es
Para cada afirmación sobre gobernanza y protección de identidades, selecciona Sí si es verdadera o No si es falsa.
- [Sí] Privileged Identity Management (PIM) permite activar un rol con privilegios solo por un tiempo limitado.
  > Entrega acceso Just-In-Time en vez de asignaciones permanentes.
- [No] PIM está incluido en la edición gratuita de Microsoft Entra ID.
  > Requiere Microsoft Entra ID P2 o Microsoft Entra ID Governance.
- [Sí] Microsoft Entra ID Protection evalúa el riesgo de los inicios de sesión, y el acceso condicional puede usar ese riesgo para decidir.
  > Las directivas basadas en riesgo requieren ID Protection, que es parte de Entra ID P2.
Referencia: https://learn.microsoft.com/entra/fundamentals/licensing

# --- Dominio 3: Soluciones de seguridad de Microsoft (35–40 %) ---

## Pregunta 7
Tema: Describe core infrastructure security services in Azure
Tipo: si_no
Idioma: es
Para cada afirmación sobre la protección de redes en Azure, selecciona Sí si es verdadera o No si es falsa.
- [No] Un grupo de seguridad de red (NSG) inspecciona el contenido de las solicitudes HTTP para bloquear inyección SQL.
  > Un NSG filtra en capas 3 y 4 (IP, puerto y protocolo). La inyección SQL la bloquea el Web Application Firewall (WAF).
- [Sí] Azure Firewall puede filtrar tráfico desde la capa 3 hasta la capa 7.
  > Es un servicio centralizado que complementa a los NSG.
- [No] El Web Application Firewall reemplaza a Azure DDoS Protection frente a ataques volumétricos de red.
  > WAF protege la capa 7. Contra ataques volumétricos se combina con Azure DDoS Protection.
Referencia: https://learn.microsoft.com/azure/networking/security/network-security

## Pregunta 8
Tema: Describe core infrastructure security services in Azure
Tipo: si_no
Idioma: es
Para cada afirmación sobre Azure Bastion y los NSG, selecciona Sí si es verdadera o No si es falsa.
- [No] Para conectarte con Azure Bastion, la máquina virtual necesita una dirección IP pública.
  > Bastion entrega RDP y SSH sin exponer la máquina virtual con una IP pública.
- [Sí] Azure Bastion permite conectarse por RDP o SSH desde el navegador, en Azure Portal.
  > Es un servicio administrado que actúa como intermediario de la conexión.
- [Sí] En un NSG, la regla con el número de prioridad más bajo se evalúa primero.
  > Al coincidir una regla, se detiene la evaluación. Un número más bajo significa mayor prioridad.
Referencia: https://learn.microsoft.com/azure/networking/design-guide/network-application-security-groups

## Pregunta 9
Tema: Describe security management capabilities of Azure
Tipo: si_no
Idioma: es
Para cada afirmación sobre Microsoft Defender for Cloud, selecciona Sí si es verdadera o No si es falsa.
- [No] Defender for Cloud solo puede evaluar recursos alojados en Azure.
  > También cubre AWS, GCP y recursos locales.
- [Sí] La puntuación de seguridad (secure score) está incluida en el plan gratuito Foundational CSPM.
  > El plan de pago Defender CSPM agrega funciones avanzadas, como el análisis de rutas de ataque.
- [Sí] Al corregir las recomendaciones, la puntuación de seguridad mejora.
  > Una puntuación más alta indica un nivel de riesgo identificado más bajo.
Referencia: https://learn.microsoft.com/azure/defender-for-cloud/concept-cloud-security-posture-management

## Pregunta 10
Tema: Describe capabilities of Microsoft Sentinel
Tipo: si_no
Idioma: es
Para cada afirmación sobre Microsoft Sentinel, selecciona Sí si es verdadera o No si es falsa.
- [Sí] Microsoft Sentinel ofrece capacidades de SIEM y de SOAR.
  > SIEM para reunir y analizar datos, SOAR para orquestar y automatizar la respuesta.
- [No] Los conectores de datos de Microsoft Sentinel solo admiten productos de Microsoft.
  > Hay más de 350 conectores, que incluyen soluciones de terceros y otras nubes.
- [Sí] Un cuaderno de estrategias (playbook) puede ejecutarse automáticamente cuando una regla de automatización coincide con un incidente.
  > También se puede ejecutar manualmente, a pedido.
Referencia: https://learn.microsoft.com/azure/sentinel/automation/run-playbooks

## Pregunta 11
Tema: Describe threat protection with Microsoft Defender XDR
Tipo: si_no
Idioma: es
Para cada afirmación sobre los componentes de Microsoft Defender XDR, selecciona Sí si es verdadera o No si es falsa.
- [Sí] Microsoft Defender for Office 365 protege contra amenazas en correos, enlaces y herramientas de colaboración.
  > Incluye, por ejemplo, la revisión de datos adjuntos con Safe Attachments.
- [No] Microsoft Defender for Identity protege los equipos portátiles contra malware.
  > Eso lo hace Defender for Endpoint. Defender for Identity usa señales de Active Directory para detectar ataques a identidades.
- [Sí] Microsoft Defender for Cloud Apps entrega visibilidad y control sobre el uso de aplicaciones SaaS.
  > Cubre aplicaciones autorizadas y no autorizadas por la organización.
Referencia: https://learn.microsoft.com/defender-xdr/microsoft-365-defender

## Pregunta 12
Tema: Describe threat protection with Microsoft Defender XDR
Tipo: si_no
Idioma: es
Para cada afirmación sobre la detección y respuesta en Microsoft Defender XDR, selecciona Sí si es verdadera o No si es falsa.
- [Sí] Defender XDR reúne en un mismo incidente alertas relacionadas de distintos productos.
  > Así se ve la historia completa del ataque en una sola cola de incidentes.
- [No] Defender XDR solo genera alertas: toda acción de contención debe hacerla un analista.
  > La interrupción automática de ataques aplica acciones de contención y la reparación automática corrige recursos afectados.
- [Sí] La búsqueda de amenazas (hunting) permite consultar datos de equipos, correo, identidades y aplicaciones en la nube.
  > Los equipos de seguridad pueden crear consultas propias sobre los datos de los distintos productos.
Referencia: https://learn.microsoft.com/defender-xdr/microsoft-365-defender

# --- Dominio 4: Soluciones de cumplimiento de Microsoft (20–25 %) ---

## Pregunta 13
Tema: Describe compliance management capabilities of Microsoft Purview
Tipo: si_no
Idioma: es
Para cada afirmación sobre Compliance Manager y Service Trust Portal, selecciona Sí si es verdadera o No si es falsa.
- [Sí] En Service Trust Portal puedes descargar informes de auditoría de los servicios en la nube de Microsoft hechos por auditores externos.
  > Para algunos documentos debes iniciar sesión y aceptar un acuerdo de confidencialidad.
- [No] La puntuación de cumplimiento de Compliance Manager garantiza que la organización cumple con una regulación.
  > Mide el avance en las acciones de mejora recomendadas; ayuda a entender la postura de cumplimiento, no la certifica.
- [Sí] Compliance Manager asigna puntos al completar acciones de mejora.
  > Cada acción pesa distinto según el riesgo asociado.
Referencia: https://learn.microsoft.com/purview/compliance-manager-scoring

## Pregunta 14
Tema: Describe information protection, data lifecycle management, and data governance capabilities of Microsoft Purview
Tipo: si_no
Idioma: es
Para cada afirmación sobre la protección de información en Microsoft Purview, selecciona Sí si es verdadera o No si es falsa.
- [Sí] Una etiqueta de confidencialidad puede aplicar cifrado a un documento, y la protección lo acompaña cuando se comparte.
  > También puede agregar marcas visuales y restricciones de acceso.
- [No] La función principal de una etiqueta de retención es cifrar el contenido.
  > Sirve para conservar o eliminar contenido. El cifrado se aplica con etiquetas de confidencialidad.
- [Sí] Una directiva de prevención de pérdida de datos (DLP) puede bloquear que un usuario comparta información sensible.
  > También puede solo advertir con una sugerencia de directiva o permitir una excepción con justificación.
Referencia: https://learn.microsoft.com/purview/dlp-learn-about-dlp

## Pregunta 15
Tema: Describe insider risk, eDiscovery, and audit capabilities in Microsoft Purview
Tipo: si_no
Idioma: es
Para cada afirmación sobre riesgo interno, eDiscovery y auditoría, selecciona Sí si es verdadera o No si es falsa.
- [No] En Insider Risk Management, los nombres de los usuarios se muestran a los analistas de forma predeterminada.
  > Los usuarios aparecen seudonimizados de forma predeterminada, para proteger su privacidad.
- [Sí] eDiscovery permite identificar, retener y exportar contenido de buzones y sitios para usarlo como evidencia.
  > Se organiza en casos y es útil para investigaciones legales.
- [No] Audit (Standard) conserva los registros por un año de forma predeterminada.
  > Son 180 días. La retención de un año corresponde a Audit (Premium) para Exchange, SharePoint, OneDrive y Microsoft Entra.
Referencia: https://learn.microsoft.com/purview/audit-solutions-overview
