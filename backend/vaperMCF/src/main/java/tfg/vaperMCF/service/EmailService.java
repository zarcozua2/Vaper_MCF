package tfg.vaperMCF.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import jakarta.mail.internet.MimeMessage;
import tfg.vaperMCF.dto.response.PedidoDto;
import tfg.vaperMCF.dto.response.DetallePedidoDto;
import java.math.BigDecimal;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String remitente;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void enviarCorreoSencillo(String destinatario, String asunto, String cuerpo) {
        try {
            SimpleMailMessage mensaje = new SimpleMailMessage();
            mensaje.setFrom(remitente);
            mensaje.setTo(destinatario);
            mensaje.setSubject(asunto);
            mensaje.setText(cuerpo);

            mailSender.send(mensaje);
            System.out.println("¡Correo enviado exitosamente a " + destinatario + "!");
        } catch (Exception e) {
            System.err.println("Error al enviar el correo: " + e.getMessage());
        }
    }

    public void enviarResumenPedido(String destinatario, PedidoDto pedido) {
        try {
            MimeMessage mensaje = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(mensaje, true, "UTF-8");

            helper.setFrom(remitente);
            helper.setTo(destinatario);
            helper.setSubject("Resumen de tu pedido #" + pedido.getIdPedido() + " - VaperMCF");

            StringBuilder html = new StringBuilder();
            html.append("<html><body style='font-family: Arial, sans-serif; color: #333;'>");
            html.append("<h2 style='color: #2c3e50;'>¡Gracias por tu compra, ").append(pedido.getNombreReceptor())
                    .append("!</h2>");
            html.append("<p>Tu pedido <strong>#").append(pedido.getIdPedido())
                    .append("</strong> ha sido confirmado y está siendo procesado.</p>");

            html.append("<h3>Detalles del pedido:</h3>");
            html.append("<table style='width: 100%; border-collapse: collapse; margin-bottom: 20px;'>");
            html.append("<thead><tr style='background-color: #f1f2f6;'>");
            html.append("<th style='padding: 10px; border: 1px solid #ddd; text-align: left;'>Producto</th>");
            html.append("<th style='padding: 10px; border: 1px solid #ddd; text-align: center;'>Cantidad</th>");
            html.append("<th style='padding: 10px; border: 1px solid #ddd; text-align: right;'>Precio U.</th>");
            html.append("<th style='padding: 10px; border: 1px solid #ddd; text-align: right;'>Subtotal</th>");
            html.append("</tr></thead><tbody>");

            BigDecimal sumaSubtotales = BigDecimal.ZERO;
            if (pedido.getDetalles() != null) {
                for (DetallePedidoDto item : pedido.getDetalles()) {
                    String nombre = item.getProducto() != null ? item.getProducto().getNombre() : "Producto";
                    BigDecimal subtotal = item.getSubtotal() != null ? item.getSubtotal() : BigDecimal.ZERO;
                    sumaSubtotales = sumaSubtotales.add(subtotal);

                    html.append("<tr>");
                    html.append("<td style='padding: 10px; border: 1px solid #ddd;'>").append(nombre).append("</td>");
                    html.append("<td style='padding: 10px; border: 1px solid #ddd; text-align: center;'>")
                            .append(item.getCantidad()).append("</td>");
                    html.append("<td style='padding: 10px; border: 1px solid #ddd; text-align: right;'>")
                            .append(item.getPrecioUnitarioFijo()).append(" €</td>");
                    html.append("<td style='padding: 10px; border: 1px solid #ddd; text-align: right;'>")
                            .append(subtotal).append(" €</td>");
                    html.append("</tr>");
                }
            }
            html.append("</tbody></table>");

            BigDecimal totalConIva = pedido.getPrecioTotal() != null ? pedido.getPrecioTotal() : BigDecimal.ZERO;
            BigDecimal descuento = sumaSubtotales.subtract(totalConIva);

            if (descuento.compareTo(new BigDecimal("0.01")) > 0) {
                html.append("<p style='text-align: right; margin: 5px 0;'><strong>Suma de Productos:</strong> ")
                        .append(sumaSubtotales).append(" €</p>");
                html.append(
                        "<p style='text-align: right; margin: 5px 0; color: #27ae60;'><strong>Descuento Aplicado:</strong> -")
                        .append(descuento).append(" €</p>");
            }

            html.append("<h3 style='text-align: right; color: #e74c3c;'>Total a Pagar: ").append(totalConIva)
                    .append(" €</h3>");

            html.append("<hr style='border: 0; border-top: 1px solid #eee; margin: 20px 0;'>");
            html.append("<p><strong>Dirección de envío:</strong> ").append(pedido.getDireccionCompleta())
                    .append("</p>");
            html.append(
                    "<p>Si tienes alguna duda, responde a este correo o contacta con nuestro equipo de soporte.</p>");
            html.append("<p>Saludos cordiales,<br><strong>El equipo de VaperMCF</strong></p>");
            html.append("</body></html>");

            helper.setText(html.toString(), true);

            mailSender.send(mensaje);
            System.out.println("¡Resumen de pedido enviado a " + destinatario + "!");
        } catch (Exception e) {
            System.err.println("Error al enviar resumen HTML: " + e.getMessage());
        }
    }
}
