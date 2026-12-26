'use strict';
const {esc,emailFrame,mailButton,linkFallback}=require('./brand-mail');

function partnerConfirmed({name,company,url,origin}){
 const title='Deine Registrierung ist bestätigt';
 const subject='UNFALLX Connect · Dein Partnerkonto ist bestätigt';
 const text=`Hallo ${name},\n\ndeine E-Mail-Adresse ist bestätigt und dein Partnerkonto für ${company} ist angelegt. Wir prüfen jetzt deinen Betrieb und melden uns zur Freigabe. Danach kannst du Schäden, Originalfotos und Dokumente übermitteln.\n\nPartnerportal: ${url}\n\nDu musst dich nicht erneut registrieren. Wenn du Fragen hast, antworte auf diese E-Mail oder schreibe an info@unfallx.com.\n\nUNFALLX · Unext GmbH`;
 const content=`<p style="margin:0 0 16px;font-size:14px">Hallo ${esc(name)},</p><p style="margin:0 0 10px;color:#c71c15;font-size:11px;font-weight:bold;letter-spacing:1.6px">REGISTRIERUNG BESTÄTIGT</p><h1 style="margin:0 0 18px;color:#17212f;font-size:28px;line-height:1.25">Dein Partnerkonto ist angelegt.</h1><p style="margin:0 0 22px;line-height:1.8">Deine E-Mail-Adresse ist bestätigt. Wir prüfen jetzt <strong style="color:#17212f">${esc(company)}</strong> und melden uns zur Freigabe. Du musst dich nicht erneut registrieren.</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f9fafb;border:1px solid #eaecf0;border-radius:16px"><tr><td style="padding:18px 20px"><strong style="color:#17212f">So geht es weiter</strong><p style="margin:9px 0 0;font-size:13px;line-height:1.8">1. UNFALLX prüft deine Firmendaten.<br>2. Du erhältst eine E-Mail zur Freigabe.<br>3. Danach übermittelst du Fälle, Originalfotos und Dokumente im Partnerportal.</p></td></tr></table>${mailButton(url,'Partnerportal öffnen')}<p style="margin:0;font-size:12px;line-height:1.7">Fragen? Antworte einfach auf diese E-Mail.</p>${linkFallback(url)}`;
 return {subject,text,html:emailFrame({content,title:subject,preheader:'Deine E-Mail ist bestätigt. Wir prüfen jetzt deinen Betrieb.',origin})};
}

function adminRegistration({company,address,url,origin}){
 const title='Neue Partnerregistrierung';
 const subject='UNFALLX · Neue Partnerregistrierung';
 const details=[['Betrieb',company.name],['Unternehmensart',company.type],['Ansprechpartner',company.contact],['E-Mail',address],['Telefon',company.phone],['Anschrift',`${company.street}, ${company.postcode} ${company.city}`]];
 const text=`Eine neue Partnerregistrierung wurde bestätigt. Der Betrieb wartet auf deine Prüfung und Freigabe.\n\n${details.map(([label,value])=>`${label}: ${value}`).join('\n')}\n\nPartner im Admin-Dashboard prüfen: ${url}\n\nUNFALLX · Unext GmbH`;
 const rows=details.map(([label,value])=>`<tr><td style="padding:10px 0;border-bottom:1px solid #eaecf0;color:#667085;font-size:12px;vertical-align:top;width:130px">${esc(label)}</td><td style="padding:10px 0;border-bottom:1px solid #eaecf0;color:#17212f;font-size:14px;vertical-align:top;word-break:break-word">${esc(value)}</td></tr>`).join('');
 const content=`<p style="margin:0 0 10px;color:#c71c15;font-size:11px;font-weight:bold;letter-spacing:1.6px">FREIGABE AUSSTEHEND</p><h1 style="margin:0 0 18px;color:#17212f;font-size:28px;line-height:1.25">Neuer Partner möchte starten.</h1><p style="margin:0 0 20px;line-height:1.8">Die E-Mail-Adresse wurde bestätigt. Bitte prüfe den Betrieb im geschützten Admin-Dashboard, bevor du den Zugang freischaltest.</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse">${rows}</table>${mailButton(url,'Partner prüfen')}${linkFallback(url)}`;
 return {subject,text,html:emailFrame({content,title:subject,preheader:`${company.name} wartet auf Prüfung und Freigabe.`,origin})};
}

module.exports={partnerConfirmed,adminRegistration};
