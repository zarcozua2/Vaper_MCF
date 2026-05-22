package tfg.vaperMCF.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import tfg.vaperMCF.dto.response.ErrorResponse;
import java.time.LocalDateTime;

@RestControllerAdvice
public class GlobalException {

    @ExceptionHandler(AppExceptions.ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(AppExceptions.ResourceNotFoundException ex) {
        return crearRespuestaError(ex.getMessage(), HttpStatus.NOT_FOUND);
    }
    

    @ExceptionHandler(AppExceptions.BadRequestException.class)
    public ResponseEntity<ErrorResponse> handleBadRequest(AppExceptions.BadRequestException ex) {
        return crearRespuestaError(ex.getMessage(), HttpStatus.BAD_REQUEST);
    }

    @ExceptionHandler(AppExceptions.UnauthorizedException.class)
    public ResponseEntity<ErrorResponse> handleNotAuthorized(AppExceptions.UnauthorizedException ex) {
        return crearRespuestaError(ex.getMessage(), HttpStatus.UNAUTHORIZED);
    }
    
  
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneralException(Exception ex) { 
        return crearRespuestaError("Ha ocurrido un error inesperado en el servidor", HttpStatus.INTERNAL_SERVER_ERROR);
    }

 
    private ResponseEntity<ErrorResponse> crearRespuestaError(String mensaje, HttpStatus status) {
        ErrorResponse error = new ErrorResponse(
                LocalDateTime.now(), 
                mensaje, 
                status.value()
        );
        return new ResponseEntity<>(error, status);
    }
}