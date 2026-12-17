import SelectValuta from "@src/features/endre-kontonummer/endring/utenlandsk-bankkonto/felter/SelectValuta";
import { text as utbetalingerText } from "@src/features/utbetalinger/utbetalingerText";
import type { Language } from "@src/shared/language/language";
import { useFormContext } from "react-hook-form";
import { text } from "../../kontonummerSkjemaText";
import type { FormFields } from "../../types";

interface Props {
    language: Language;
}

const ValutaField = ({ language }: Props) => {
    const {
        register,
        setValue,
        watch,
        trigger,
        formState: { errors, isSubmitted },
    } = useFormContext<FormFields>();

    return (
        <SelectValuta
            {...register("valuta", {
                required: text.valutaPaakrevd[language],
            })}
            id={"valuta"}
            submitted={isSubmitted}
            label={text.valutaLabel[language]}
            hjelpetekst={
                <>
                    <p>{utbetalingerText.valutaHjelp1[language]}</p>
                    <p>{utbetalingerText.valutaHjelp2[language]}</p>
                </>
            }
            option={watch().valuta}
            onChange={(value) => {
                setValue("valuta", value);
                if (isSubmitted) {
                    trigger();
                }
            }}
            error={errors?.valuta?.message}
            language={language}
        />
    );
};

export default ValutaField;
