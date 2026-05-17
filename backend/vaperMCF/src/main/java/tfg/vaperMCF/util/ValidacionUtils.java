package tfg.vaperMCF.util;

public class ValidacionUtils {

    public static boolean esDniValido(String dni) {
        if (dni == null || dni.trim().isEmpty() || !dni.matches("^[0-9]{8}[a-zA-Z]$")) {
            return false;
        }
        
        String numeros = dni.substring(0, 8);
        char letraDNI = Character.toUpperCase(dni.charAt(8));

        String letras = "TRWAGMYFPDXBNJZSQVHLCKE";
        int numero = Integer.parseInt(numeros);
        char letraCorrecta = letras.charAt(numero % 23);

        return letraDNI == letraCorrecta;
    }
}
