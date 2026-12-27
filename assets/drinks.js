/* Drink list di Bamboo: la leggono la pagina /drink (QR sui tavoli) e la home del sito.
   Per cambiare drink, prezzi o allergeni si modifica solo questo file.
   Prezzi in euro: p = prezzo (nei vini: bottiglia), pc = calice. a = numeri allergeni (legenda sotto), na:true = analcolico.
   Nelle sezioni con lab:true i prezzi hanno la scritta bottiglia / calice. Un vino solo al calice ha pc e niente p.
   glass = disegno del bicchiere: long, rocks, wine, coupe, flute, white, red, beer, bottle. */
window.BAMBOO_DRINKS = {
menu: [
 {id:'cocktail', glass:'coupe', it:"Martini & Up", en:"Martini & Up", items:[
  {it:["Aviation", "Old Tom gin, maraschino, succo di limone, crème de violette"], en:["Aviation", "Old Tom gin, maraschino liqueur, lemon juice, crème de violette"], p:14, a:[]},
  {it:["Cosmopolitan", "Vodka, triple sec, cranberry, lime"], en:["Cosmopolitan", "Vodka, triple sec, cranberry, lime"], p:10, a:[]},
  {it:["Dirty Martini", "London dry gin, vermouth dry, salamoia di olive verdi"], en:["Dirty Martini", "London dry gin, dry vermouth, green olive brine"], p:13, a:[12]},
  {it:["Dry Martini", "London dry gin, vermouth dry"], en:["Dry Martini", "London dry gin, dry vermouth"], p:14, a:[12]},
  {it:["Last Word", "Gin, Chartreuse verde, maraschino, succo di lime"], en:["Last Word", "Gin, Green Chartreuse, maraschino liqueur, lime juice"], p:13, a:[]},
  {it:["Manhattan", "Rye whiskey, vermouth rosso dolce, Angostura bitters, ciliegia al maraschino"], en:["Manhattan", "Rye whiskey, sweet red vermouth, Angostura bitters, maraschino cherry"], p:13, a:[12]},
  {it:["Porn Star Martini", "Vodka, liquore alla vaniglia, purea di maracuja, succo di lime, zucchero vanigliato. Franciacorta a parte"], en:["Porn Star Martini", "Vodka, vanilla liqueur, passion fruit purée, lime juice, vanilla sugar. Franciacorta on the side"], p:13, a:[12]}
 ]},
 {id:'short', glass:'rocks', it:"Short drinks", en:"Short drinks", items:[
  {it:["Black Russian", "Vodka, liquore al caffè"], en:["Black Russian", "Vodka, coffee liqueur"], p:14, a:[]},
  {it:["Canchánchara", "Rum invecchiato 3 anni, sciroppo al miele, succo di lime, menta"], en:["Canchánchara", "Three-year-old rum, honey syrup, lime juice, mint"], p:14, a:[]},
  {it:["Gin Basil Smash", "Gin, succo di limone, zucchero, basilico fresco"], en:["Gin Basil Smash", "Gin, lemon juice, sugar, fresh basil"], p:10, a:[]},
  {it:["Margarita", "Tequila, triple sec, lime, bordo di sale"], en:["Margarita", "Tequila, triple sec, lime, salt rim"], p:10, a:[]},
  {it:["Mi-To", "Campari, vermouth rosso Punto e Mes, Angostura bitters"], en:["Mi-To", "Campari, Punto e Mes red vermouth, Angostura bitters"], p:13, a:[12]},
  {it:["Penicillin", "Blended Scotch whisky, succo di limone, sciroppo di miele e zenzero, torbato di Islay"], en:["Penicillin", "Blended Scotch whisky, lemon juice, honey and ginger syrup, Islay single malt float"], p:13, a:[]},
  {it:["South Side", "Gin, lime, zucchero, menta"], en:["South Side", "Gin, lime, sugar, mint"], p:10, a:[]},
  {it:["Spicy Margarita", "Tequila, triple sec, lime, peperoncino"], en:["Spicy Margarita", "Tequila, triple sec, lime, chili"], p:10, a:[]},
  {it:["White Russian", "Vodka, liquore al caffè, panna"], en:["White Russian", "Vodka, coffee liqueur, cream"], p:14, a:[7]}
 ]},
 {id:'long', glass:'long', it:"Long drinks", en:"Long drinks", items:[
  {it:["Batanga", "Tequila blanco, succo di lime, Coca-Cola, sale"], en:["Batanga", "Blanco tequila, lime juice, Coca-Cola, salt"], p:14, a:[]},
  {it:["Bloody Mary", "Vodka, succo di pomodoro, succo di limone, salsa Worcestershire, Tabasco, sale al sedano, pepe nero"], en:["Bloody Mary", "Vodka, tomato juice, lemon juice, Worcestershire sauce, Tabasco, celery salt, black pepper"], p:14, a:[1,4,9]},
  {it:["Fernandito", "Fernet-Branca, Coca-Cola"], en:["Fernandito", "Fernet-Branca, Coca-Cola"], p:12, a:[]},
  {it:["Gin Lemon", "Gin, lemon soda, limone"], en:["Gin Lemon", "Gin, lemon soda, lemon"], p:10, a:[]},
  {it:["Gin Tonic", "Gin, acqua tonica, lime"], en:["Gin Tonic", "Gin, tonic water, lime"], p:10, a:[]},
  {it:["Jack's Lemonade", "Jack Daniel's, triple sec, succo di limone, lemon soda"], en:["Jack's Lemonade", "Jack Daniel's, triple sec, lemon juice, lemon soda"], p:10, a:[]},
  {it:["Long Island", "Vodka, gin, rum, tequila, triple sec, limone, cola"], en:["Long Island Iced Tea", "Vodka, gin, rum, tequila, triple sec, lemon, cola"], p:12, a:[]},
  {it:["Paloma", "Tequila, soda al pompelmo rosa, lime"], en:["Paloma", "Tequila, pink grapefruit soda, lime"], p:10, a:[]},
  {it:["Vodka Lemon", "Vodka, lemon soda, limone"], en:["Vodka Lemon", "Vodka, lemon soda, lemon"], p:10, a:[]},
  {it:["Vodka Tonic", "Vodka, acqua tonica, lime"], en:["Vodka Tonic", "Vodka, tonic water, lime"], p:10, a:[]}
 ]},
 {id:'tropical', glass:'wine', it:"Tropical", en:"Tropical", items:[
  {it:["Mojito", "Rum bianco, lime, zucchero di canna, menta, soda"], en:["Mojito", "White rum, lime, cane sugar, mint, soda water"], p:12, a:[]},
  {it:["Mojito Maracuja", "Rum bianco, maracuja, lime, zucchero di canna, menta, soda"], en:["Passion Fruit Mojito", "White rum, passion fruit, lime, cane sugar, mint, soda water"], p:13, a:[]},
  {it:["Piña Colada", "Rum invecchiato 3 anni, crema di cocco, succo d’ananas"], en:["Piña Colada", "Three-year-old rum, coconut cream, pineapple juice"], p:13, a:[]},
  {it:["Rum Banana", "Blend di rum, purea di banana, succo di lime, lemon soda"], en:["Rum Banana", "Rum blend, banana purée, lime juice, lemon soda"], p:13, a:[]}
 ]},
 {id:'spritz', glass:'wine', it:"Spritz", en:"Spritz", items:[
  {it:["Spritz Aperol", "Aperol, prosecco, soda"], en:["Aperol Spritz", "Aperol, prosecco, soda"], p:8, a:[12]},
  {it:["Spritz Campari", "Campari, prosecco, soda"], en:["Campari Spritz", "Campari, prosecco, soda"], p:8, a:[12]},
  {it:["Spritz Hugo", "Sciroppo di fiori di sambuco, prosecco, soda, menta, lime"], en:["Hugo Spritz", "Elderflower syrup, prosecco, soda, mint, lime"], p:10, a:[12]}
 ]},
 {id:'sour', glass:'rocks', it:"Sour", en:"Sours", items:[
  {it:["Vodka Sour", "Vodka, succo di limone, zucchero, albume"], en:["Vodka Sour", "Vodka, lemon juice, sugar, egg white"], p:12, a:[3]},
  {it:["Vodka Sour Maracuja", "Vodka, maracuja, succo di limone, zucchero, albume"], en:["Passion Fruit Vodka Sour", "Vodka, passion fruit, lemon juice, sugar, egg white"], p:12, a:[3]},
  {it:["Vodka Sour Cranberry", "Vodka, cranberry, succo di limone, zucchero, albume"], en:["Cranberry Vodka Sour", "Vodka, cranberry, lemon juice, sugar, egg white"], p:12, a:[3]},
  {it:["Vodka Sour Fragola", "Vodka, fragola, succo di limone, zucchero, albume"], en:["Strawberry Vodka Sour", "Vodka, strawberry, lemon juice, sugar, egg white"], p:12, a:[3]},
  {it:["Whiskey Sour", "Whiskey, succo di limone, zucchero, albume"], en:["Whiskey Sour", "Whiskey, lemon juice, sugar, egg white"], p:12, a:[3]},
  {it:["Clover Club", "London dry gin, succo di limone, sciroppo di lampone, albume pastorizzato"], en:["Clover Club", "London dry gin, lemon juice, raspberry syrup, pasteurised egg white"], p:12, a:[3]}
 ]},
 {id:'bollicine', glass:'flute', it:"Bollicine", en:"Sparkling", lab:true, items:[
  {it:["Franciacorta Terre d'Aenòr", "Franciacorta DOCG, metodo classico"], en:["Franciacorta Terre d'Aenòr", "Franciacorta DOCG, traditional method"], p:40, pc:10, a:[12]},
  {it:["Franciacorta", "Metodo classico, Italia"], en:["Franciacorta", "Traditional method, Italy"], p:80, a:[12]},
  {it:["Bellavista", "Franciacorta, Italia"], en:["Bellavista", "Franciacorta, Italy"], p:90, a:[12]},
  {it:["Bollinger", "Champagne, Francia"], en:["Bollinger", "Champagne, France"], p:200, a:[12]},
  {it:["Veuve Clicquot", "Champagne, Francia"], en:["Veuve Clicquot", "Champagne, France"], p:150, a:[12]}
 ]},
 {id:'bianchi', glass:'white', it:"Bianchi", en:"White wines", lab:true, items:[
  {it:["Ribolla Gialla", "Vitigno del Friuli"], en:["Ribolla Gialla", "Grape from Friuli"], p:30, pc:6, a:[12]},
  {it:["Gewürztraminer René Meyer", "Bianco aromatico, Alsazia"], en:["Gewürztraminer René Meyer", "Aromatic white, Alsace"], p:40, a:[12]},
  {it:["Passerina", "Bianco di Marche e Abruzzo"], en:["Passerina", "White from Marche and Abruzzo"], p:28, a:[12]},
  {it:["Pinot Grigio", "Bianco secco"], en:["Pinot Grigio", "Dry white"], p:28, a:[12]}
 ]},
 {id:'rossi', glass:'red', it:"Rossi", en:"Red wines", lab:true, items:[
  {it:["Sangiovese", "Rosso, solo al calice"], en:["Sangiovese", "Red, by the glass only"], pc:6, a:[12]},
  {it:["Chianti", "Toscana, DOCG"], en:["Chianti", "Tuscany, DOCG"], p:35, pc:6, a:[12]},
  {it:["Amarone della Valpolicella", "Veneto, DOCG"], en:["Amarone della Valpolicella", "Veneto, DOCG"], p:80, a:[12]}
 ]},
 {id:'birre', glass:'beer', it:"Birre", en:"Beers", items:[
  {it:["Raffo", "Birra chiara, Taranto"], en:["Raffo", "Lager from Taranto"], p:8, a:[1]},
  {it:["Saint Benoît Blanche", "Birra di frumento belga"], en:["Saint Benoît Blanche", "Belgian wheat beer"], p:8, a:[1]}
 ]},
 {id:'bottiglie', glass:'bottle', it:"Bottiglie", en:"Bottles", items:[
  {it:["SKY", "Vodka"], en:["SKY", "Vodka"], p:100, a:[]},
  {it:["Moskovskaya", "Vodka"], en:["Moskovskaya", "Vodka"], p:100, a:[]},
  {it:["42 Below", "Vodka"], en:["42 Below", "Vodka"], p:80, a:[]},
  {it:["Gin Mare", "Gin"], en:["Gin Mare", "Gin"], p:150, a:[]},
  {it:["Bombay", "Gin"], en:["Bombay", "Gin"], p:100, a:[]},
  {it:["Malfy", "Gin"], en:["Malfy", "Gin"], p:120, a:[]},
  {it:["Havana Club Especial", "Rum cubano"], en:["Havana Club Especial", "Cuban rum"], p:100, a:[]},
  {it:["Tequila", "Messico"], en:["Tequila", "Mexico"], p:100, a:[]},
  {it:["Patrón", "Tequila"], en:["Patrón", "Tequila"], p:150, a:[]},
  {it:["Ferrari", "Trento DOC, metodo classico"], en:["Ferrari", "Trento DOC, traditional method"], p:50, a:[12]},
  {it:["Ferrari Black", "Trento DOC, metodo classico"], en:["Ferrari Black", "Trento DOC, traditional method"], p:80, a:[12]}
 ]}
],
allergens: {
 it:['Cereali contenenti glutine','Crostacei','Uova','Pesce','Arachidi','Soia','Latte e lattosio','Frutta a guscio','Sedano','Senape','Semi di sesamo','Anidride solforosa e solfiti','Lupini','Molluschi'],
 en:['Cereals containing gluten','Crustaceans','Eggs','Fish','Peanuts','Soybeans','Milk and lactose','Tree nuts','Celery','Mustard','Sesame seeds','Sulphur dioxide and sulphites','Lupin','Molluscs']
}
};
