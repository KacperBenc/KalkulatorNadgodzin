// ======== Klasa ObliczeniaPodatkowe ========
class ObliczeniaPodatkowe {
  static SkladkaEmerytalna = 0.0976;
  static SkladkaRentowa = 0.015;
  static SkladkaChorobowa = 0.0245;
  static SkladkaZdrowotna = 0.09;
  static PodatekDochodowy = 0.12;

  static DodajSkladkiSpoleczne(kwota) {
    const sumaSkladek =
      this.SkladkaChorobowa + this.SkladkaEmerytalna + this.SkladkaRentowa;
    return kwota / (1 - sumaSkladek);
  }

  static OdejmijSkladkiSpoleczne(kwota) {
    const sumaSkladek =
      this.SkladkaChorobowa + this.SkladkaEmerytalna + this.SkladkaRentowa;
    return kwota * (1 - sumaSkladek);
  }

  static WyliczPodstaweOpodatkowaniaDoBrutto(kwotaNetto) {
    return kwotaNetto / (1 - (this.PodatekDochodowy + this.SkladkaZdrowotna));
  }

  static OdejmijPodatekDochodowy(kwota) {
    return (1 - this.PodatekDochodowy) * kwota;
  }

  static WyliczSkladkeZdrowotnaDoNetto(podstawaOpodatkowania) {
    return this.SkladkaZdrowotna * podstawaOpodatkowania;
  }

  static WyliczStawkeBrutto(kwotaNetto = 0) {
    kwotaNetto = this.WyliczPodstaweOpodatkowaniaDoBrutto(kwotaNetto);
    kwotaNetto = this.DodajSkladkiSpoleczne(kwotaNetto);
    return Math.round(kwotaNetto * 100) / 100;
  }

  static WyliczStawkeNetto(kwotaBrutto) {
    kwotaBrutto = this.OdejmijSkladkiSpoleczne(kwotaBrutto);
    const skladkaZdrowotna = this.WyliczSkladkeZdrowotnaDoNetto(kwotaBrutto);
    kwotaBrutto = this.OdejmijPodatekDochodowy(kwotaBrutto);

    return Math.round((kwotaBrutto - skladkaZdrowotna) * 100) / 100;
  }
}

// ======== Klasa ObliczeniaNadgodzin ========
class ObliczeniaNadgodzin {
  static ObliczStawkeGodzinowa(
    liczbaGodzinWKwartale,
    podstawaWynagrodzeniaBrutto,
    premieNetto1 = 0,
    premieNetto2 = 0,
    premieNetto3 = 0
  ) {
    const sumaPremiiBrutto = ObliczeniaPodatkowe.WyliczStawkeBrutto(
      premieNetto1 + premieNetto2 + premieNetto3
    );
    const sumaBrutto = 3 * podstawaWynagrodzeniaBrutto + sumaPremiiBrutto;

    return Math.round((sumaBrutto / liczbaGodzinWKwartale) * 100) / 100;
  }

  static ObliczSumeNadgodzinBrutto(
    stawkaGodzinowa,
    iloscNadgodzin50 = 0,
    iloscNadgodzin100 = 0
  ) {
    return (
      Math.round(
        (stawkaGodzinowa * 1.5 * iloscNadgodzin50 +
          stawkaGodzinowa * 2 * iloscNadgodzin100) * 100
      ) / 100
    );
  }
}

// ======== Obsługa formularza ========
document.getElementById("formNadgodziny").addEventListener("submit", function (e) {
  e.preventDefault();

  const godzinyKwartal = parseFloat(document.getElementById("godzinyKwartal").value);
  const podstawaBrutto = parseFloat(document.getElementById("podstawaBrutto").value);
  const premia1 = parseFloat(document.getElementById("premia1").value) || 0;
  const premia2 = parseFloat(document.getElementById("premia2").value) || 0;
  const premia3 = parseFloat(document.getElementById("premia3").value) || 0;
  const nadgodziny50 = parseInt(document.getElementById("nadgodziny50").value) || 0;
  const nadgodziny100 = parseInt(document.getElementById("nadgodziny100").value) || 0;

  const stawkaBrutto = ObliczeniaNadgodzin.ObliczStawkeGodzinowa(
    godzinyKwartal,
    podstawaBrutto,
    premia1,
    premia2,
    premia3
  );

  const stawkaNetto = ObliczeniaPodatkowe.WyliczStawkeNetto(stawkaBrutto);

  // Stawki 50% i 100%
  const stawka50Brutto = Math.round(stawkaBrutto * 1.5 * 100) / 100;
  const stawka50Netto = ObliczeniaPodatkowe.WyliczStawkeNetto(stawka50Brutto);
  const stawka100Brutto = Math.round(stawkaBrutto * 2 * 100) / 100;
  const stawka100Netto = ObliczeniaPodatkowe.WyliczStawkeNetto(stawka100Brutto);

  const sumaNadgodzinBrutto = ObliczeniaNadgodzin.ObliczSumeNadgodzinBrutto(
    stawkaBrutto,
    nadgodziny50,
    nadgodziny100
  );

  const sumaNadgodzinNetto = ObliczeniaPodatkowe.WyliczStawkeNetto(sumaNadgodzinBrutto);

  // Wyświetlenie wyników
  document.getElementById("stawkaBrutto").textContent = stawkaBrutto.toFixed(2);
  document.getElementById("stawkaNetto").textContent = stawkaNetto.toFixed(2);
  document.getElementById("stawka50Brutto").textContent = stawka50Brutto.toFixed(2);
  document.getElementById("stawka50Netto").textContent = stawka50Netto.toFixed(2);
  document.getElementById("stawka100Brutto").textContent = stawka100Brutto.toFixed(2);
  document.getElementById("stawka100Netto").textContent = stawka100Netto.toFixed(2);
  document.getElementById("nadgodzinyBrutto").textContent = sumaNadgodzinBrutto.toFixed(2);
  document.getElementById("nadgodzinyNetto").textContent = sumaNadgodzinNetto.toFixed(2);
});
