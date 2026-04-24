package tfg.vaperMCF.util;

public class Validadores {
	
    public static boolean isDniNieValido(String documento) {
        if (documento == null || documento.isEmpty()) return false;
        return documento.matches("^[XYZ]?\\d{5,8}[A-Z]$");
    }

    public static boolean isEmailValido(String email) {
        if (email == null || email.isEmpty()) return false;
        return email.matches("^[A-Za-z0-9+_.-]+@(.+)$");
    }

    public static boolean isCodigoPostalValido(String cp) {
        if (cp == null || cp.isEmpty()) return false;
        return cp.matches("^\\d{5}$");
    }
    
    public static boolean isTarjetaCreditoValida(String tarjeta) {
        if (tarjeta == null || tarjeta.isEmpty()) return false;
        // Simplify Visa/Mastercard (16 digits)
        return tarjeta.replace(" ", "").matches("^\\d{16}$");
    }
}
