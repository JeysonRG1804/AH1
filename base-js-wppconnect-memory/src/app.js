import { join } from 'path'
import { createBot, createProvider, createFlow, addKeyword, utils, EVENTS } from '@builderbot/bot'
import { MemoryDB as Database } from '@builderbot/bot'
import { WPPConnectProvider as Provider } from '@builderbot/provider-wppconnect'
import Portal from '@bot-whatsapp/portal'
import express from 'express'
import cors from 'cors'
import fs from 'fs'

const app = express()
app.use(express.json())
app.use(cors())

const PORT = process.env.PORT ?? 3008

// Global provider variable
let adapterProvider

// === Flows ===

const flowGracias = addKeyword([EVENTS.ACTION]).addAnswer(
    [
        '🙏 ¡Gracias por tu interés en Ahora Nación - Base Callao!',
        '✨ Tu participación es fundamental para construir el cambio que el Callao necesita.',
        '🇵🇪 Juntos construimos un mejor futuro para nuestra región.'
    ]
).addAction(async (ctx, { endFlow }) => {
    return endFlow()
})

const flowAfiliarse = addKeyword([EVENTS.ACTION]).addAnswer(
    [
        'Afiliarte a Ahora Nación Callao es sumarte a un movimiento que promueve la participación ciudadana, la transparencia y el desarrollo del Callao. Juntos construiremos una región más justa, solidaria y con oportunidades para todos.',
        'Puedes ingresar a nuestro portal de afiliaciones para completar tu registro:',
    ]).addAnswer('➡️ ENLACE DE AFILIACIÓN OFICIAL: http://ahoranacioncallao.com/ahoranacion/participa.html').addAction(async (ctx, { gotoFlow }) => {
        return gotoFlow(flowGracias)
    })

const flowPersonero = addKeyword([EVENTS.ACTION]).addAnswer(
    [
        '⚖️ Ser personero es defender la democracia desde las urnas. Tu labor es fiscalizar la transparencia electoral durante toda la jornada: Instalación, Sufragio y Escrutinio.',
        'Como personero de Ahora Nación Callao, serás un guardián del voto ciudadano.',
        'Puedes ingresar a nuestro portal de personeros para completar tu registro:',
    ]).addAnswer('➡️ ENLACE DE PERSONERO OFICIAL: http://ahoranacioncallao.com/ahoranacion/participa.html').addAction(async (ctx, { gotoFlow }) => {
        return gotoFlow(flowGracias)
    })

const flowEstatuto = addKeyword([EVENTS.ACTION])
    .addAnswer([
        '📜 El Estatuto de Ahora Nación Callao establece los principios, deberes y derechos que guían nuestra acción política.',
        'Es la base que asegura una gestión democrática, participativa y comprometida con los valores de transparencia y justicia.',
        '',
        '📄 Te enviaremos el documento en un momento...'
    ])
    .addAction(async (ctx, { gotoFlow }) => {
        try {
            const pdfUrl = join(process.cwd(), 'pdf', 'ESTATUTO-AN.pdf')
            let jid = ctx.from
            // Ensure JID has correct suffix for WPPConnect if needed, but usually provider handles it or we use what comes in ctx.from
            // WPPConnect usually works with number@c.us
            if (!jid.includes('@')) {
                jid = jid + '@c.us'
            }

            await adapterProvider.vendor.sendFile(jid, pdfUrl, 'Estatuto-Ahora-Nacion-Callao.pdf', 'Aquí tienes el estatuto')

            console.log(`✅ PDF Estatuto enviado a ${jid}`)
        } catch (err) {
            console.error('❌ Error enviando PDF Estatuto:', err)
        }

        return gotoFlow(flowGracias)
    })

const flowIdeario = addKeyword([EVENTS.ACTION]).addAnswer(
    [
        '“El Ideario de Ahora Nación Callao se basa en la justicia social, la igualdad de oportunidades y el respeto por la dignidad humana.\nCreemos en un Callao con progreso, solidaridad y participación activa de sus ciudadanos.”:',
    ]).addAnswer('➡️ ENLACE DE IDEARIO OFICIAL: http://ahoranacioncallao.com/ahoranacion/ideario.html').addAction(async (ctx, { gotoFlow }) => {
        return gotoFlow(flowGracias)
    })

const flowOrganizacion = addKeyword([EVENTS.ACTION]).addAnswer(
    [
        '“Nuestra organización se estructura en comités distritales y vecinales, integrados por ciudadanos comprometidos con el cambio.\nTrabajamos unidos para fortalecer la participación y la representación de cada chalaco.”',
    ]).addAnswer('➡️ ENLACE DE ORGANIZACIÓN OFICIAL: http://ahoranacioncallao.com/ahoranacion/organizacion.html').addAction(async (ctx, { gotoFlow }) => {
        return gotoFlow(flowGracias)
    })

const flowLiderazgo = addKeyword([EVENTS.ACTION]).addAnswer(
    [
        '“Ahora Nación Callao impulsa un liderazgo ético, transparente y comprometido con el servicio a la comunidad. Formamos líderes que inspiran con su ejemplo y trabajan por el bienestar y desarrollo del Callao.”',
    ]).addAnswer('➡️ ENLACE DE LIDERAZGO OFICIAL: http://ahoranacioncallao.com/ahoranacion/participa.html').addAction(async (ctx, { gotoFlow }) => {
        return gotoFlow(flowGracias)
    })

const menuFlow = addKeyword([EVENTS.ACTION]).addAnswer(
    ['🇵🇪 ¡Gracias por tu compromiso con HORA NACION - BASE CALLAO!',
        'Necesitamos guardianes de la democracia en Lima y Callao.',
        '',
        'Elige la opción que mejor se adapte a tu interés (responde solo con el número):',
        '1️⃣ Afiliarse: "Únete a nuestra fuerza ciudadana, sé parte del cambio."',
        '2️⃣ Ser personero: "Defiende la democracia, participa como personero."',
        '3️⃣ Estatuto: "Reglamento que guía nuestra acción política y ética."',
        '4️⃣ Ideario: "Creemos en justicia, desarrollo y unión para el Callao."',
        '5️⃣ Organización: "Nos organizamos en bases vecinales y equipos distritales."',
        '6️⃣ Liderazgo: "Formamos líderes comprometidos con el progreso chalaco."',
        '',
        '¿Deseas volver al menú principal?',
        'Escribe *MENÚ* para ver nuevamente las opciones disponibles'],
    { capture: true },
    async (ctx, { flowDynamic, gotoFlow }) => {
        const body = ctx.body.trim()
        if (!['1', '2', '3', '4', '5', '6', 'MENÚ'].includes(body)) {
            await flowDynamic('❌ Respuesta no válida, selecciona una de las opciones.')
            return gotoFlow(menuFlow)
        }
        switch (body) {
            case '1':
                return gotoFlow(flowAfiliarse)
            case '2':
                return gotoFlow(flowPersonero)
            case '3':
                return gotoFlow(flowEstatuto)
            case '4':
                return gotoFlow(flowIdeario)
            case '5':
                return gotoFlow(flowOrganizacion)
            case '6':
                return gotoFlow(flowLiderazgo)
            case 'MENÚ':
                return gotoFlow(menuFlow)
        }
    }
)

const flowOpcion1 = addKeyword([EVENTS.ACTION]).addAnswer(
    ['✅ ¡Excelente! Para iniciar tu registro como Personero de la Dra. Yesmi Katia Ortega Rojas y asegurar tu acreditación, por favor, haz clic en el siguiente enlace y completa el formulario:',
        '➡️ ENLACE DE INSCRIPCIÓN OFICIAL: [PEGAR AQUÍ EL ENLACE EXACTO A LA PÁGINA WEB DE LA DRA. YESMI ORTEGA]',
        'Una vez completado, nos comunicaremos contigo para las coordinaciones. ¡Gracias por defender la democracia!'],
    { capture: true },
    async (ctx, { flowDynamic, gotoFlow }) => {
        if (!['1', '0'].includes(ctx.body)) {
            await flowDynamic('❌ Respuesta no válida, selecciona una de las opciones.')
            return gotoFlow(flowOpcion1)
        }
        switch (ctx.body) {
            case '1':
                return gotoFlow(flowGracias)
            case '0':
                return gotoFlow(menuFlow)
        }
    }
)

const flowOpcion2 = addKeyword([EVENTS.ACTION]).addAnswer(
    ['✅ ¡Excelente! Para iniciar tu registro como Personero de la Dra. Yesmi Katia Ortega Rojas y asegurar tu acreditación, por favor, haz clic en el siguiente enlace y completa el formulario:',
        '➡️ ENLACE DE INSCRIPCIÓN OFICIAL: [PEGAR AQUÍ EL ENLACE EXACTO A LA PÁGINA WEB DE LA DRA. YESMI ORTEGA]',
        'Una vez completado, nos comunicaremos contigo para las coordinaciones. ¡Gracias por defender la democracia!'],
    { capture: true },
    async (ctx, { flowDynamic, gotoFlow }) => {
        if (!['1', '0'].includes(ctx.body)) {
            await flowDynamic('❌ Respuesta no válida, selecciona una de las opciones.')
            return gotoFlow(flowOpcion1)
        }
        switch (ctx.body) {
            case '1':
                return gotoFlow(flowGracias)
            case '0':
                return gotoFlow(menuFlow)
        }
    }
)

const flowPersoneros = addKeyword(['personeros', 'personero', 'menu personeros'])
    .addAnswer([
        '🇵🇪 ¡Gracias por tu compromiso cDra. Yesmi Katia Ortega Rojas!',
        'Necesitamos guardianes de la democracia en Lima y Callao. La inscripción se realiza únicamente a través de nuestra plataforma web.',
        '',
        'Elige la opción que mejor se adapte a tu interés (responde solo con el número):',
        '1️⃣  IR A INSCRIPCIÓN: Registrarme como Personero de Mesa',
        '2️⃣  Conocer mi Rol: ¿Qué hace un Personero de Mesa?',
        '3️⃣  Requisitos y Próximas Capacitaciones'
    ], { capture: true }, async (ctx, { flowDynamic, fallBack, gotoFlow }) => {
        const entrada = (ctx.body || '').trim().toLowerCase()

        if (entrada === '1') {
            return gotoFlow(flowOpcion1)
        }

        if (entrada === '2') {
            await flowDynamic([
                '⚖️ El Personero es el Guardián del Voto: Tu misión es fiscalizar la transparencia electoral durante toda la jornada: Instalación, Sufragio y Escrutinio.',
                'Tu compromiso es vital. Para formalizar tu interés y obtener la credencial, debes registrarte:',
                '➡️ Ir a Inscripción (Opción 1): [PEGAR AQUÍ EL ENLACE EXACTO A LA PÁGINA WEB DE LA DRA. YESMI ORTEGA]',
                'Responde 1 para ir directo al registro.'
            ])
            return
        }

        if (entrada === '3') {
            await flowDynamic([
                '🎓 Requisitos Clave: \n1) DNI vigente (Derecho de Sufragio). \n2) Disponibilidad todo el día de las elecciones.',
                'Capacitación: Recibirás el cronograma específico para tu distrito solo después de completar el registro oficial en la web.',
                '¡No esperes más! Regístrate y asegura tu cupo:',
                '➡️ Ir a Inscripción (Opción 1): [PEGAR AQUÍ EL ENLACE EXACTO A LA PÁGINA WEB DE LA DRA. YESMI ORTEGA]',
                'Responde 1 para ir directo al registro.'
            ])
            return
        }

        await flowDynamic('❌ Opción no válida. Responde 1, 2 o 3.')
        return fallBack()
    })

const flowPrincipal = addKeyword(EVENTS.WELCOME)
    .addAnswer([
        '👋 Bienvenido(a) a la cuenta de AHORA NACIÓN *BASE CALLAO*. Nuestro compromiso es contigo y con el futuro.',
        '¿Quieres conocer cómo sumarte a nuestro movimiento?'
    ])
    .addAction(async (ctx, { gotoFlow }) => {
        try {
            const imgPath = join(process.cwd(), 'img', 'inicio.png')
            if (fs.existsSync(imgPath)) {
                let jid = ctx.from
                if (!jid.includes('@')) {
                    jid = jid + '@c.us'
                }
                await adapterProvider.vendor.sendImage(jid, imgPath, 'inicio.png', '')
                console.log(`✅ Imagen de bienvenida enviada a ${jid}`)
            } else {
                console.warn('Imagen de bienvenida no encontrada en:', imgPath)
            }
        } catch (err) {
            console.error('Error enviando imagen de bienvenida:', err)
        }

        return gotoFlow(menuFlow)
    })

const main = async () => {
    const adapterDB = new Database()
    const adapterFlow = createFlow([
        flowPrincipal,
        menuFlow,
        flowPersoneros,
        flowGracias,
        flowAfiliarse,
        flowPersonero,
        flowEstatuto,
        flowIdeario,
        flowOrganizacion,
        flowLiderazgo,
        flowOpcion1,
        flowOpcion2
    ])

    adapterProvider = createProvider(Provider)

    const { handleCtx, httpServer } = await createBot({
        flow: adapterFlow,
        provider: adapterProvider,
        database: adapterDB,
    })

    // API Endpoints
    app.post('/api/enviar-mensaje-afiliados', async (req, res) => {
        const { numero, nombre } = req.body || {}
        if (!numero || !nombre) {
            return res.status(400).json({ error: 'Faltan datos' })
        }

        const jid = numero.replace(/\D/g, '') + '@c.us'

        try {
            const mensaje = `🙏 ¡Gracias ${nombre}! Tu registro como *AFILIADO* ha sido recibido con éxito.\n
            Un asesor se comunicará contigo pronto para completar las coordinaciones. Por favor, ten a mano tu DNI.\n`

            await adapterProvider.sendMessage(jid, mensaje, {})
            console.log(`✅ Mensaje enviado a ${jid}`)
            return res.status(200).json({ status: 'Mensaje enviado' })
        } catch (err) {
            console.error('❌ Error enviando mensaje:', err)
            return res.status(500).json({ error: 'Error interno al enviar mensaje' })
        }
    })

    app.post('/api/enviar-mensaje-personeros', async (req, res) => {
        const { numero, nombre } = req.body || {}
        if (!numero || !nombre) {
            return res.status(400).json({ error: 'Faltan datos' })
        }

        const jid = numero.replace(/\D/g, '') + '@c.us'

        try {
            const mensaje = `🙏 ¡Gracias ${nombre}! Tu registro como *PERSONERO* ha sido recibido con éxito.\n
            Un asesor se comunicará contigo pronto para completar las coordinaciones. Por favor, ten a mano tu DNI.\n`

            await adapterProvider.sendMessage(jid, mensaje, {})
            console.log(`✅ Mensaje enviado a ${jid}`)
            return res.status(200).json({ status: 'Mensaje enviado' })
        } catch (err) {
            console.error('❌ Error enviando mensaje:', err)
            return res.status(500).json({ error: 'Error interno al enviar mensaje' })
        }
    })

    app.listen(3005, () => {
        console.log('Servidor para appscript escuchando en puerto 3005')
    })

    httpServer(+PORT)
    Portal(adapterProvider)
}

main()
