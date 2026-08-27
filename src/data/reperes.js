/**
 * Repères de développement par tranche d'âge (en mois).
 *
 * ⚠️ Repères INDICATIFS, jamais une norme : ce cadrage est repris tel quel de
 * l'application d'origine et s'affiche à l'écran avec cette mention. Les clés
 * de tranche (« 0-3 », « 3-6 », …) et l'ORDRE des repères dans chaque liste
 * sont significatifs : le statut de chaque repère est enregistré sous la clé
 * `${catégorie}-${index}`. Insérer un repère au milieu d'une liste décalerait
 * les observations déjà enregistrées.
 */

export const REPERES = {
  '0-3': {
    autonomie: ["Exprime ses besoins par les pleurs","Commence à s'apaiser avec l'aide de l'adulte","Réflexes archaïques (succion, agrippement, Moro)","Porte les mains à la bouche","Rythmes veille/sommeil/faim qui s'organisent"],
    dev: ["Redresse la tête en position ventrale (2-3 mois)","Mains souvent fermées","Suit un visage/objet du regard","Fixe le visage de l'adulte","Sourire réflexe puis social (6 sem.–2 mois)"],
    langage: ["Pleurs qui se différencient selon le besoin","Premiers gazouillis (« areu »)","Se calme à la voix familière","Tourne la tête vers un son","Maintient le contact visuel pendant les soins"],
  },
  '3-6': {
    autonomie: ["Attrape volontairement et porte à la bouche","Maintien de tête stable (4 mois)","Manifeste plaisir/déplaisir clairement","Anticipe le repas, le bain"],
    dev: ["Se retourne (dos-ventre puis ventre-dos)","Tient assis avec soutien","S'appuie sur les avant-bras en position ventrale","Préhension volontaire, passe la ligne médiane","Joue avec ses mains"],
    langage: ["Rit aux éclats","Babillage et vocalises variées","« Dialogue » sonore en réponse","Vocalise pour attirer l'attention","Réagit selon le ton de la voix"],
  },
  '6-9': {
    autonomie: ["Tient assis seul (7-8 mois)","Tient son biberon","Débute la cuillère et les purées","Attrape de petits morceaux","Angoisse de séparation et peur de l'étranger (~8 mois)","Attachement au doudou"],
    dev: ["Position assise stable, se penche pour attraper","Passe un objet d'une main à l'autre","Début du déplacement (rampe, quatre pattes)","Permanence de l'objet qui se consolide","Tape/secoue/lance (cause-effet)"],
    langage: ["Babillage redoublé (« ba-ba », « da-da »)","Réagit à son prénom","Sensible à l'intonation, comprend le « non » au ton","Imite des sons","Cherche l'origine d'un son hors de vue"],
  },
  '9-12': {
    autonomie: ["Mange avec les doigts","Boit à la tasse avec aide","Coopère à l'habillage (tend le bras)","Pointe du doigt ce qu'il veut","Imite les gestes du quotidien"],
    dev: ["Se met debout en se tenant","Se déplace le long des meubles","Tient debout quelques instants","Pince fine pouce-index","Met dedans/sort, empile","Permanence de l'objet acquise"],
    langage: ["Premiers mots avec sens (« papa », « maman »)","Comprend des consignes simples avec le geste","Comprend « non », « bravo »","Pointage de désignation (attention conjointe)","Jargon expressif"],
  },
  '12-18': {
    autonomie: ["Commence à manger seul à la cuillère","Boit seul à la tasse","Enlève chaussettes/chaussures","Coopère à l'habillage","Signale parfois la couche sale","Apporte un objet sur demande"],
    dev: ["Marche seul (12-18 mois)","S'accroupit et se relève, grimpe","Pousse/tire en marchant","Tour de 2-3 cubes","Gribouille spontanément","Tourne les pages d'un livre"],
    langage: ["5 à 10 mots puis enrichissement","Mots-phrases","Comprend des consignes sans le geste","Désigne images et parties du corps","Comprend beaucoup plus qu'il ne dit"],
  },
  '18-24': {
    autonomie: ["Mange seul plus proprement","Participe à l'habillage/déshabillage","Se lave les mains avec aide","Intérêt naissant possible pour le pot","Range un objet sur demande","Affirme ses goûts"],
    dev: ["Court (maladroitement)","Monte/descend les escaliers avec aide","Tape dans un ballon","Tour de 4-6 cubes","Tourne les pages une à une","Début du jeu symbolique (fait « semblant »)"],
    langage: ["Explosion lexicale (≈ 50 mots vers 2 ans)","Associe deux mots (« encore lait »)","Nomme objets et images","Comprend des consignes en deux temps","Début du « moi »"],
  },
  '24-30': {
    autonomie: ["Mange seul proprement (cuillère, fourchette)","S'habille/se déshabille en partie","Apprentissage de la propreté de jour","Se lave les mains seul","Imite les tâches ménagères","Début de l'opposition (« c'est moi »)"],
    dev: ["Court bien, s'arrête et tourne","Saute sur place à pieds joints","Monte l'escalier en alternant (avec appui)","Tour de 6-8 cubes","Trace un trait vertical, imite un rond","Jeu symbolique développé"],
    langage: ["Phrases de 2-3 mots","Utilise « je », « moi », « tu »","Pose des questions (« c'est quoi ? »)","Vocabulaire ≈ 200-300 mots","Comprend dans/sur, grand/petit","Chante des bribes de comptines"],
  },
  '30-36': {
    autonomie: ["Propreté de jour souvent acquise","S'habille avec peu d'aide","Mange à table avec couverts, se sert un verre","Range de façon autonome","Exprime émotions et besoins verbalement","Début de coopération avec les autres enfants"],
    dev: ["Pédale sur un tricycle","Saute à pieds joints en avant","Tient sur un pied quelques secondes","Monte l'escalier en alternant sans appui","Dessine un rond fermé, bonhomme têtard","Enfile de grosses perles"],
    langage: ["Phrases de 3-4 mots et plus","Raconte un petit événement","Utilise pluriels, « pourquoi », verbes","Compris par des personnes extérieures","Vocabulaire ≈ 500-1000 mots","Connaît son prénom"],
  },
};
