import { isAuthApiError, isAuthRetryableFetchError } from "@supabase/supabase-js";
import type { TextKey } from "../../i18n/texts/types";

// Errors when logging in: the key of the text to show.
export function getLogInErrorMessage(error: unknown): TextKey {
    if(isAuthApiError(error) && error.code === "invalid_credentials") {
        return "error.wrongLogIn";
    } else if (isAuthApiError(error) && error.code === "email_not_confirmed") {
        return "error.emailNotConfirmed";
    } else if (isAuthRetryableFetchError(error)){
        return "error.logInNetwork";
    } else {
        return "error.logIn";
    }
}