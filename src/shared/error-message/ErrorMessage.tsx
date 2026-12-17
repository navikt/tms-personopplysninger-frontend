import { Alert } from "@navikt/ds-react";
import styles from "./ErrorMessage.module.css";

export interface HTTPError {
    code: number;
    text: string;
}

const ErrorMessage = () => (
    <div className={styles.container}>
        <Alert role="alert" variant="error">
            Oisann, noe gikk galt ved henting av data!
        </Alert>
    </div>
);

export default ErrorMessage;
