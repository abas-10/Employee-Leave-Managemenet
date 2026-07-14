package com.employeeleave.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.function.Function;

@Service
public class JwtService
{

    private final String secretKey;
    private final long expirationMs;

    public JwtService(
            @Value("${jwt.secret}") String secretKey,
            @Value("${jwt.expiration-ms}") long expirationMs)
    {
        this.secretKey = secretKey;
        this.expirationMs = expirationMs;
    }

    private SecretKey getSigningKey()
    {
        return Keys.hmacShaKeyFor(secretKey.getBytes(StandardCharsets.UTF_8));
    }

    //====================================
    // Generate Token
    //====================================

    public String generateToken(String username)
    {

        return Jwts.builder()
                .subject(username)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + expirationMs))
                .signWith(getSigningKey())
                .compact();

    }

    //====================================
    // Extract Username
    //====================================

    public String extractUsername(String token)
    {
        return extractClaim(token, Claims::getSubject);
    }

    //====================================
    // Extract Claim
    //====================================

    public <T> T extractClaim(
            String token,
            Function<Claims, T> resolver)
    {

        Claims claims = extractAllClaims(token);

        return resolver.apply(claims);

    }

    //====================================
    // Extract Claims
    //====================================

    private Claims extractAllClaims(String token)
    {

        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();

    }

    //====================================
    // Validate Token
    //====================================

    public boolean isTokenValid(String token, String username)
    {

        String extractedUsername = extractUsername(token);

        return extractedUsername.equals(username)
                && !isTokenExpired(token);

    }

    private boolean isTokenExpired(String token)
    {
        return extractExpiration(token).before(new Date());
    }

    private Date extractExpiration(String token)
    {
        return extractClaim(token, Claims::getExpiration);
    }

}
