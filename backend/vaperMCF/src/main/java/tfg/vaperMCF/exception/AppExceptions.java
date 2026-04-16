package tfg.vaperMCF.exception;

public class AppExceptions {
	
	// Excepción para recursos no encontrados (404)
    public static class ResourceNotFoundException extends RuntimeException {
        public ResourceNotFoundException(String message) {
            super(message);
        }
    }

    // Excepción para datos inválidos (400)
    public static class BadRequestException extends RuntimeException {
        public BadRequestException(String message) {
            super(message);
        }
    }

    // Excepción para accesos prohibidos (401)
    public static class UnauthorizedException extends RuntimeException {
        public UnauthorizedException(String message) {
            super(message);
        }
    }
	
}
