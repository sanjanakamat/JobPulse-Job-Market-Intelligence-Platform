package com.jobpulse.config;

import com.jobpulse.dto.MarketOverviewResponse;

import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisConnectionFactory;

import org.springframework.data.redis.serializer.JacksonJsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext;

import java.time.Duration;

@Configuration
@EnableCaching
public class RedisCacheConfig {

    @Bean
    public RedisCacheManager cacheManager(
            RedisConnectionFactory connectionFactory) {

        JacksonJsonRedisSerializer<MarketOverviewResponse> serializer =
                new JacksonJsonRedisSerializer<>(
                        MarketOverviewResponse.class
                );

        RedisCacheConfiguration overviewConfig =
                RedisCacheConfiguration.defaultCacheConfig()

                        .entryTtl(Duration.ofMinutes(10))

                        .disableCachingNullValues()

                        .serializeValuesWith(
                                RedisSerializationContext
                                        .SerializationPair
                                        .fromSerializer(serializer)
                        );

        return RedisCacheManager.builder(connectionFactory)

                .withCacheConfiguration(
                        "overview",
                        overviewConfig
                )

                .transactionAware()

                .build();
    }
}