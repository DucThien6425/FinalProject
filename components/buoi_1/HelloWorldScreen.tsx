import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

const HelloWorldScreen = () => {
    return(
        <View style={styles.container}>
            <Text style={{fontSize:30,fontWeight:'bold',color:'orange'}}>Hello, World!</Text>
        </View> 
    )
    
};
const styles = StyleSheet.create({
    container: {
        flex: 1,    
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fff',
    },
});

export default HelloWorldScreen;