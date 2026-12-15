/**
 * Public FAQ about softball in South Africa. Shown on /faq and given to Google as FAQPage data,
 * so keep every answer factual. Coach reviews changes before they go live.
 */
export type Faq = { q: string; a: string };
export type FaqGroup = { title: string; items: Faq[] };

export const faqUpdated = "2026-12-14";

export const faq: Record<"en" | "af", FaqGroup[]> = {
  en: [
    {
      title: "Softball basics",
      items: [
        {
          q: "What is softball?",
          a: "Softball is a bat-and-ball team sport played by two teams of nine players on a diamond-shaped field. The pitcher throws underhand, batters try to hit the ball and run around four bases, and a team scores a run each time a player gets home safely. A standard game is seven innings. South Africa plays fastpitch softball.",
        },
        {
          q: "How is softball different from baseball?",
          a: "Softball uses a bigger ball (about 30 cm around, compared with about 23 cm in baseball), a smaller field and underhand pitching. Bases are 18.29 m (60 ft) apart, compared with 27.43 m (90 ft) in baseball, and a game is seven innings instead of nine. In adult fastpitch the pitching distance is 13.11 m (43 ft) for women and 14.02 m (46 ft) for men.",
        },
        {
          q: "What is Double Ball?",
          a: "Double Ball is a fun, social game from Unplug Sports that teaches new players softball and baseball skills. At Bulls Club, players aged 9 to 11 start in the Bullpen playing Double Ball before moving on to social and competitive softball.",
        },
        {
          q: "What equipment do I need to start?",
          a: "To start you only need a glove that fits, comfortable sports clothes and running shoes or cleats. Clubs and schools usually have bats, balls and batting helmets for beginners. Batting helmets with a face guard are worn when batting, and catchers wear a full catcher's kit.",
        },
      ],
    },
    {
      title: "Playing softball in South Africa",
      items: [
        {
          q: "Who governs softball in South Africa?",
          a: "Softball South Africa (SSA) is the national governing body. It is affiliated with the World Baseball Softball Confederation (WBSC) and SASCOC, runs the men's and women's national teams and organises the National Provincial Championships. Each province has its own association, such as the Gauteng Softball Association (GASA), and regions have their own club and school leagues.",
        },
        {
          q: "How do I start playing softball in South Africa?",
          a: "Find a club or school team near you in the Unplug Sports Directory, then contact them to ask about training times. Most clubs welcome beginners and juniors. In Pretoria you can also start at the Unplug Sports Academy or Bulls Club at Crafford Stadium, Rietondale.",
        },
        {
          q: "At what age can children start playing softball?",
          a: "Children can start from primary school. In Tshwane, primary schools play in the TSSA primary school leagues, and high schools play in age groups such as U14, U15 and U19. At Bulls Club, new players aged 9 to 11 start with Double Ball. Adults can start at any age through a club.",
        },
        {
          q: "When is the softball season in South Africa?",
          a: "It depends on the league. TSSA school softball in Tshwane is played in the 3rd school term, JSA school softball in Johannesburg in the 1st and 4th terms, and the GASA provincial league from January to March. TSA club leagues in Tshwane run their own seasons, for example the Clubs Spring season.",
        },
        {
          q: "What is the difference between TSA and TSSA?",
          a: "TSA is the Tshwane Softball Association, which runs club softball in Tshwane (Men's and Women's Major League and Reserve League). TSSA is the Tshwane Schools Softball Association, which runs school softball for primary and high schools in Tshwane. Players often play for their school in TSSA and for a club in TSA.",
        },
        {
          q: "How are the TSSA high school leagues organised?",
          a: "TSSA high school softball has girls leagues A to E and a boys F league. The A League is the top girls division, B is the second tier, C and D are development and participation leagues, and E is mainly for B-teams of A and B League schools. TSSA fixtures, results and the Tshwane finals at Crafford Stadium are shown in the Unplug Sports Community.",
        },
        {
          q: "Where is softball played in Gauteng?",
          a: "Main venues include Crafford Stadium in Rietondale, Pretoria, and fields in Mamelodi, Atteridgeville and Valhalla (Centurion) in Tshwane; Barnard Stadium in Kempton Park (Ekurhuleni); and Randburg and Bosmont in Johannesburg. See the Directory for addresses.",
        },
      ],
    },
    {
      title: "Umpiring, scoring and coaching",
      items: [
        {
          q: "How do I become a softball umpire in South Africa?",
          a: "Learn the rules, train, then gain experience at league games. The Unplug Sports Softball Umpire course (R1500) teaches the rules and umpire mechanics online, and the community's umpiring space connects you with other umpires. Contact your regional association to start umpiring league games.",
        },
        {
          q: "How do I learn to keep score in softball?",
          a: "Ask your club or school to let you shadow an experienced scorer at games, and join the scoring space in the Unplug Sports Community, where scorers share tips and score sheets.",
        },
        {
          q: "What is 3D Coaching?",
          a: "3D Coaching is the Unplug Sports coaching model. Coaches train the Body (fundamentals and skills), train the Mind (focus, nerves, pressure and confidence) and care for the Heart (faith, character and identity). It coaches process goals instead of win-at-all-costs outcome goals. The 3D Coaching course is available in the community.",
        },
      ],
    },
    {
      title: "About the Unplug Sports Community",
      items: [
        {
          q: "What is the Unplug Sports Community?",
          a: "It is the online home for South African softball and flag football, run by Unplug Sports from Crafford Stadium, Rietondale, Pretoria. Players, parents, coaches, umpires, scorers and organisers get a community feed, courses, fixtures and results, clubs, academies, events and the Unplug Ministry Huddles. It is available in English and Afrikaans.",
        },
        {
          q: "Is it free to join?",
          a: "Yes. A free account gives you the community feed, events and intro lessons. Paid membership and paid courses, such as 3D Coaching and the Softball Umpire course, unlock more. You can pay with PayFast or EFT.",
        },
        {
          q: "Can children join the community?",
          a: "Yes. Members under 18 need a parent or guardian to approve their account before it opens, in line with POPIA.",
        },
        {
          q: "How do I add or correct a club in the Directory?",
          a: "Email admin@unplugsports.co.za with the club or organisation name, province and town, training venue, leagues, contact details and social links.",
        },
      ],
    },
  ],
  af: [
    {
      title: "Sagtebal basiese beginsels",
      items: [
        {
          q: "Wat is sagtebal?",
          a: "Sagtebal is 'n kolf-en-bal-spansport wat deur twee spanne van nege spelers op 'n diamantvormige veld gespeel word. Die werper gooi onderhands, kolwers probeer die bal slaan en om vier basisse hardloop, en 'n span kry 'n lopie elke keer as 'n speler veilig tuis kom. 'n Standaardwedstryd is sewe beurte. Suid-Afrika speel kitsbal-sagtebal (fastpitch).",
        },
        {
          q: "Hoe verskil sagtebal van bofbal?",
          a: "Sagtebal gebruik 'n groter bal (omtrent 30 cm, teenoor omtrent 23 cm by bofbal), 'n kleiner veld en onderhandse werpwerk. Basisse is 18,29 m (60 voet) uit mekaar, teenoor 27,43 m (90 voet) by bofbal, en 'n wedstryd is sewe beurte in plaas van nege. By volwasse kitsbal is die werpafstand 13,11 m (43 voet) vir vroue en 14,02 m (46 voet) vir mans.",
        },
        {
          q: "Wat is Double Ball?",
          a: "Double Ball is 'n prettige, sosiale spel van Unplug Sports wat nuwe spelers sagtebal- en bofbalvaardighede leer. By Bulls Klub begin spelers van 9 tot 11 jaar in die Bullpen met Double Ball voordat hulle na sosiale en kompeterende sagtebal gaan.",
        },
        {
          q: "Watter toerusting het ek nodig om te begin?",
          a: "Om te begin het jy net 'n handskoen wat pas, gemaklike sportklere en hardloopskoene of spykerskoene nodig. Klubs en skole het gewoonlik kolwe, balle en kolfhelms vir beginners. Kolfhelms met 'n gesigskerm word gedra wanneer jy kolf, en vangers dra 'n volledige vangerstel.",
        },
      ],
    },
    {
      title: "Sagtebal speel in Suid-Afrika",
      items: [
        {
          q: "Wie beheer sagtebal in Suid-Afrika?",
          a: "Softball South Africa (SSA) is die nasionale beheerliggaam. Dit is geaffilieer by die World Baseball Softball Confederation (WBSC) en SASCOC, bestuur die mans- en vroue- nasionale spanne en reël die Nasionale Provinsiale Kampioenskappe. Elke provinsie het sy eie vereniging, soos die Gauteng Softball Association (GASA), en streke het hul eie klub- en skoleligas.",
        },
        {
          q: "Hoe begin ek sagtebal speel in Suid-Afrika?",
          a: "Soek 'n klub of skoolspan naby jou in die Unplug Sports Gids en kontak hulle oor oefentye. Die meeste klubs verwelkom beginners en juniors. In Pretoria kan jy ook by die Unplug Sports Akademie of Bulls Klub by Crafford-stadion, Rietondale, begin.",
        },
        {
          q: "Op watter ouderdom kan kinders begin sagtebal speel?",
          a: "Kinders kan van laerskool af begin. In Tshwane speel laerskole in die TSSA laerskoolligas, en hoërskole speel in ouderdomsgroepe soos O14, O15 en O19. By Bulls Klub begin nuwe spelers van 9 tot 11 jaar met Double Ball. Volwassenes kan op enige ouderdom by 'n klub begin.",
        },
        {
          q: "Wanneer is die sagtebalseisoen in Suid-Afrika?",
          a: "Dit hang van die liga af. TSSA skolesagtebal in Tshwane word in die 3de skoolkwartaal gespeel, JSA skolesagtebal in Johannesburg in die 1ste en 4de kwartaal, en die GASA provinsiale liga van Januarie tot Maart. TSA klubligas in Tshwane het hul eie seisoene, byvoorbeeld die Klubs Lente-seisoen.",
        },
        {
          q: "Wat is die verskil tussen TSA en TSSA?",
          a: "TSA is die Tshwane Softball Association, wat klubsagtebal in Tshwane bestuur (Mans- en Vroue- Hoofliga en Reserweliga). TSSA is die Tshwane Schools Softball Association, wat skolesagtebal vir laer- en hoërskole in Tshwane bestuur. Spelers speel dikwels vir hul skool in TSSA en vir 'n klub in TSA.",
        },
        {
          q: "Hoe is die TSSA hoërskoolligas georganiseer?",
          a: "TSSA hoërskoolsagtebal het meisiesligas A tot E en 'n seuns F-liga. Die A-liga is die top meisiesafdeling, B is die tweede vlak, C en D is ontwikkelings- en deelnameligas, en E is hoofsaaklik vir B-spanne van A- en B-ligaskole. TSSA se wedstryde, uitslae en die Tshwane-eindstryde by Crafford-stadion word in die Unplug Sports Gemeenskap gewys.",
        },
        {
          q: "Waar word sagtebal in Gauteng gespeel?",
          a: "Hoofvelde sluit in Crafford-stadion in Rietondale, Pretoria, en velde in Mamelodi, Atteridgeville en Valhalla (Centurion) in Tshwane; Barnard-stadion in Kemptonpark (Ekurhuleni); en Randburg en Bosmont in Johannesburg. Sien die Gids vir adresse.",
        },
      ],
    },
    {
      title: "Skeidsregters, telling en afrigting",
      items: [
        {
          q: "Hoe word ek 'n sagtebalskeidsregter in Suid-Afrika?",
          a: "Leer die reëls, kry opleiding en kry dan ondervinding by ligawedstryde. Die Unplug Sports Sagtebal Skeidsregterskursus (R1500) leer die reëls en skeidsregtertegnieke aanlyn, en die gemeenskap se skeidsregterruimte verbind jou met ander skeidsregters. Kontak jou streeksvereniging om ligawedstryde te begin blaas.",
        },
        {
          q: "Hoe leer ek om telling by sagtebal te hou?",
          a: "Vra jou klub of skool om saam met 'n ervare teller by wedstryde te sit, en sluit aan by die telling-ruimte in die Unplug Sports Gemeenskap, waar tellers wenke en telkaarte deel.",
        },
        {
          q: "Wat is 3D Afrigting?",
          a: "3D Afrigting is die Unplug Sports afrigtingsmodel. Afrigters oefen die Liggaam (grondbeginsels en vaardighede), oefen die Gees (fokus, senuwees, druk en selfvertroue) en sorg vir die Hart (geloof, karakter en identiteit). Dit rig prosesdoelwitte af in plaas van wen-ten-alle-koste uitkomsdoelwitte. Die 3D Afrigtingskursus is in die gemeenskap beskikbaar.",
        },
      ],
    },
    {
      title: "Oor die Unplug Sports Gemeenskap",
      items: [
        {
          q: "Wat is die Unplug Sports Gemeenskap?",
          a: "Dit is die aanlyn tuiste vir Suid-Afrikaanse sagtebal en vlagvoetbal, bestuur deur Unplug Sports vanaf Crafford-stadion, Rietondale, Pretoria. Spelers, ouers, afrigters, skeidsregters, tellers en organiseerders kry 'n gemeenskapsvoer, kursusse, wedstryde en uitslae, klubs, akademies, geleenthede en die Unplug Bediening Huddles. Dit is in Engels en Afrikaans beskikbaar.",
        },
        {
          q: "Is dit gratis om aan te sluit?",
          a: "Ja. 'n Gratis rekening gee jou die gemeenskapsvoer, geleenthede en inleidende lesse. Betaalde lidmaatskap en betaalde kursusse, soos 3D Afrigting en die Sagtebal Skeidsregterskursus, sluit meer oop. Jy kan met PayFast of EFT betaal.",
        },
        {
          q: "Kan kinders by die gemeenskap aansluit?",
          a: "Ja. Lede onder 18 het 'n ouer of voog nodig om hul rekening goed te keur voordat dit oopmaak, in lyn met POPIA.",
        },
        {
          q: "Hoe voeg ek 'n klub by die Gids of maak 'n fout reg?",
          a: "E-pos admin@unplugsports.co.za met die klub of organisasie se naam, provinsie en dorp, oefenveld, ligas, kontakbesonderhede en sosiale media-skakels.",
        },
      ],
    },
  ],
};
