package tfg.vaperMCF.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import tfg.vaperMCF.dto.response.ErrorResponse;
import tfg.vaperMCF.exception.AppExceptions;

import java.time.LocalDateTime;

@RestControllerAdvice
public class GlobalException {

    // Maneja cualquier 404
    @ExceptionHandler(AppExceptions.ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(AppExceptions.ResourceNotFoundException ex) {
        ErrorResponse error = new ErrorResponse(
                LocalDateTime.now(), 
                ex.getMessage(), 
                HttpStatus.NOT_FOUND.value()
        );
        return new ResponseEntity<>(error, HttpStatus.NOT_FOUND);
    }

    // Maneja cualquier 400
    @ExceptionHandler(AppExceptions.BadRequestException.class)
    public ResponseEntity<ErrorResponse> handleBadRequest(AppExceptions.BadRequestException ex) {
        ErrorResponse error = new ErrorResponse(
                LocalDateTime.now(), 
                ex.getMessage(), 
                HttpStatus.BAD_REQUEST.value()
        );
        return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
    }
    
    // Maneja cualquier 401
    @ExceptionHandler(AppExceptions.UnauthorizedException.class)
    public ResponseEntity<ErrorResponse> handleNotAuthorized(AppExceptions.UnauthorizedException ex) {
        ErrorResponse error = new ErrorResponse(
                LocalDateTime.now(), 
                ex.getMessage(), 
                HttpStatus.UNAUTHORIZED.value()
        );
        return new ResponseEntity<>(error, HttpStatus.BAD_REQUEST);
    }

    // Maneja errores inesperados (500) 
    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGeneralException(Exception ex) {
        ErrorResponse error = new ErrorResponse(
                LocalDateTime.now(), 
                "Ha ocurrido un error inesperado en el servidor", 
                HttpStatus.INTERNAL_SERVER_ERROR.value()
        );
        return new ResponseEntity<>(error, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}
