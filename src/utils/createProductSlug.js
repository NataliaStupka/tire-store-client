// функція, яка генерує назву-посилання з характеристик + _id.

const translitMap = {
  а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ye",
  ж: "zh", з: "z", и: "y", і: "i", ї: "yi", й: "y", к: "k", л: "l",
  м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u",
  ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ь: "",
  ю: "yu", я: "ya", "'": "", "’": "",
}


// Slug - читаєма частина URL-адреси
export const createProductSlug = (product) => {

    if (!product) return ''; // поверне порожню сторінку
    if(typeof product === 'string') return product; // якщо передали просто строку id, а не {}

    const {_id, category, title, producer, modelTire, diskModel, size } = product;
    const isRim = category === 'rims' || title === 'rims';
    const typeWord = isRim ? "dysk" : "shyna";
    const formattedSize = isRim && size ? `r${size}` : size || "";

    // ???? тому що прибрали поля у формі
  const sizeLower = (size || "").toLowerCase();
  const hasPrefix = sizeLower.startsWith("шина") || sizeLower.startsWith("диск");
  const hasModel = modelTire && sizeLower.includes(modelTire.toLowerCase());
  const hasProducer = producer && sizeLower.includes(producer.toLowerCase());
  
// const baseString = isRim 
// ? `${typeWord} ${producer || ""} ${formattedSize} ${diskModel || ""}`
//  : `${typeWord} ${producer || ""} ${modelTire || ""} ${formattedSize}`;    
  const baseString = isRim
    ? `${hasPrefix ? "" : typeWord} ${hasProducer ? "" : producer || ""} ${hasPrefix ? size : formattedSize} ${diskModel || ""}`
    : `${hasPrefix ? "" : typeWord} ${hasProducer ? "" : producer || ""} ${hasModel ? "" : modelTire || ""} ${size || ""}`;


const rawText = baseString
    .toLowerCase() 
    .split("") //розбивка
    .map((char) => translitMap[char] ?? char)
    .join("") // склейка
    .replace(/[^a-z0-9]+/g, "-") // Замінює пробілиб, скобки, слеши на дефіс
    .replace(/^-+|-+$/g, "");    // Прибирає зайві дефіси по краям

    return rawText ? `${rawText}-${_id}` : _id
}



    
   
