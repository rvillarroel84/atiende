import assert from "node:assert/strict";
import { answer } from "./engine";
import { exampleBusiness, exampleConversations } from "./sample";
import { statusOf } from "./format";
import type { Knowledge } from "./types";

let failed = 0;

function check(name: string, cond: boolean, detail?: unknown): void {
  if (!cond) {
    failed += 1;
    console.error("FAIL", name, detail ?? "");
  } else {
    console.log("ok", name);
  }
}

const sunday = answer("¿A qué hora abren el domingo?", exampleBusiness);
check("domingo no deriva", sunday.handoff === false, sunday);
check("domingo menciona 9:00", sunday.text.includes("9:00 a 13:00"), sunday.text);
check("domingo no inventa otro horario", !sunday.text.includes("5to"), sunday.text);

const para = answer("¿Tienen paracetamol?", exampleBusiness);
check("paracetamol no deriva", para.handoff === false, para);
check("paracetamol precio", para.text.includes("Bs 12"), para.text);
check("paracetamol nombre", para.text.toLowerCase().includes("paracetamol"), para.text);

const alias = answer("¿Tienen acetaminofén?", exampleBusiness);
check("acetaminofen equivale a paracetamol", alias.handoff === false && alias.text.includes("Bs 12"), alias);

const delivery = answer("¿Hacen delivery al 4to anillo?", exampleBusiness);
check("delivery no deriva", delivery.handoff === false, delivery);
check("delivery menciona 4to", delivery.text.includes("4to anillo"), delivery.text);
check("delivery menciona Bs 10", delivery.text.includes("Bs 10"), delivery.text);

const fifth = answer("¿Llegan al 5to anillo?", exampleBusiness);
check("5to anillo no afirma que sí llegan", fifth.handoff === false && !fifth.text.startsWith("Sí"), fifth);
check("5to anillo dice que no", fifth.text.toLowerCase().includes("no llegamos"), fifth.text);

const labs = answer("¿Hacen análisis de sangre?", exampleBusiness);
check("analisis deriva", labs.handoff === true, labs);
check("analisis avisa persona", labs.text.includes("persona"), labs.text);

const morfina = answer("¿Tienen morfina?", exampleBusiness);
check("morfina deriva", morfina.handoff === true, morfina);

const dose = answer("¿Qué dosis de paracetamol le doy a mi bebé?", exampleBusiness);
check("dosis deriva y no vende", dose.handoff === true && !dose.text.includes("Bs 12"), dose);

const invoice = answer("¿Me pueden facturar a nombre de mi empresa?", exampleBusiness);
check("factura deriva", invoice.handoff === true, invoice);

const qr = answer("¿Aceptan QR?", exampleBusiness);
check("qr no deriva", qr.handoff === false && qr.text.toLowerCase().includes("qr"), qr);

const where = answer("¿Dónde quedan?", exampleBusiness);
check("ubicacion", where.handoff === false && where.text.includes("3er anillo"), where);

const hello = answer("Hola", exampleBusiness);
check("saludo", hello.handoff === false && hello.text.includes("Farmacia San Martín"), hello);

const ibu = answer("¿Cuánto cuesta el ibuprofeno?", exampleBusiness);
check("ibuprofeno", ibu.handoff === false && ibu.text.includes("Bs 15"), ibu);

const cafe: Knowledge = {
  name: "Café Central",
  category: "Restaurante",
  hours: "Lunes a viernes de 8:00 a 18:00. Sábados de 9:00 a 13:00.",
  location: "Calle Libertad 100, Cochabamba.",
  notes: "No hacemos delivery. El café es de los Yungas.",
  faqs: [],
  products: [{ id: "c1", name: "Café con leche", price: "Bs 14", detail: "Taza grande" }],
};

const cafeMiss = answer("¿Tienen paracetamol?", cafe);
check("otro negocio no hereda la farmacia", cafeMiss.handoff === true, cafeMiss);

const cafeSat = answer("¿A qué hora abren el sábado?", cafe);
check("otro negocio usa su horario", cafeSat.handoff === false && cafeSat.text.includes("9:00 a 13:00"), cafeSat.text);

const cafeDrink = answer("¿Tienen café con leche?", cafe);
check("otro negocio usa su producto", cafeDrink.handoff === false && cafeDrink.text.includes("Bs 14"), cafeDrink.text);

const cafeNo = answer("¿Hacen delivery?", cafe);
check("nota negativa no arranca con sí", cafeNo.handoff === false && !cafeNo.text.startsWith("Sí"), cafeNo.text);

const threads = exampleConversations(Date.now());
check("ana resuelta", statusOf(threads[0]) === "resuelto", statusOf(threads[0]));
check("luis resuelto", statusOf(threads[1]) === "resuelto", statusOf(threads[1]));
check("carla atendida", statusOf(threads[2]) === "atendido", statusOf(threads[2]));
check("carla paso a persona", threads[2].messages.some((message) => message.handoff), threads[2]);

if (failed) {
  console.error(`${failed} pruebas fallaron`);
  process.exit(1);
}
console.log("todas las pruebas pasaron");
