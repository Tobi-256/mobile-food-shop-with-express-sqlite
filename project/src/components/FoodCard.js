import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { formatCurrency } from '../utils/formatters';
import { getProductImageSource } from '../utils/imageMap';

const FoodCard = ({ item, onPress }) => {

    return (
        <TouchableOpacity style={styles.container} onPress={onPress}>
            <Image source={getProductImageSource(item.image)} style={styles.image} />
            <View style={styles.infoContainer}>
                <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
                {item.category && (
                    <Text style={styles.category}>{item.category}</Text>
                )}
                <Text style={styles.price}>{formatCurrency(item.price)}</Text>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#fff',
        borderRadius: 12,
        overflow: 'hidden',
        margin: 5,
        width: '47%',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
    },
    image: {
        width: '100%',
        height: 140,
        resizeMode: 'cover',
    },
    infoContainer: {
        padding: 10,
    },
    name: {
        fontSize: 16,
        fontWeight: '600',
        color: '#333',
        marginBottom: 4,
        minHeight: 40,
    },
    category: {
        fontSize: 12,
        color: '#007bff',
        marginBottom: 5,
        fontWeight: '500',
    },
    price: {
        fontSize: 16,
        color: '#28a745',
        fontWeight: 'bold',
        marginTop: 5,
    },
});

export default FoodCard;