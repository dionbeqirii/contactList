import React, { useState, useMemo, useCallback } from 'react';
import { 
  View, 
  StyleSheet, 
  SectionList, 
  TouchableOpacity, 
  Linking, 
  Platform,
  SafeAreaView,
  KeyboardAvoidingView, // Për të menaxhuar tastierën në modal
} from 'react-native';
import { 
  Provider as PaperProvider, 
  MD3DarkTheme, 
  MD3LightTheme, 
  Appbar, 
  TextInput, 
  List, 
  Avatar, 
  Text,
  useTheme, 
  Modal, // Komponenti i Modal
  Portal, // Komponenti i Portal
  Button, // Komponenti i Button
} from 'react-native-paper';

// --- Konfigurimi i Temave ---

const CustomDarkTheme = {
  ...MD3DarkTheme,
  colors: {
    ...MD3DarkTheme.colors,
    primary: '#0A84FF',
    surface: '#1C1C1E',
    background: '#000000',
    onSurface: '#FFFFFF',
    text: '#FFFFFF',
    placeholder: '#8E8E93',
  },
};

const CustomLightTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#007AFF',
    surface: '#FFFFFF',
    background: '#F2F2F7',
    onSurface: '#000000',
    text: '#000000',
    placeholder: '#C7C7CC',
  },
};

const ThemeContext = React.createContext({
  toggleTheme: () => {},
  isDarkTheme: true,
});

// --- Të dhënat dhe Seksionimi ---

// Funksion për gjenerimin e të dhënave fillestare (kthehet array e sheshtë)
const generateInitialContactData = () => {
  const names = [
    "Arben", "Blerina", "Kreshnik", "Drita", "Endrit", "Fjolla", "Gazmend", "Hana", "Ilir", "Jona",
    "Kastriot", "Lira", "Mergim", "Nora", "Orion", "Pranvera", "Qëndrim", "Rina", "Shkëlqim", "Teuta",
    "Alban", "Besarta", "Genti", "Donika", "Elsa", "Fatjon", "Gjergj", "Herolinda", "Ismet", "Jonida",
    "Kujtim", "Liridona", "Mentor", "Njomza", "Petrit", "Qamile", "Rilind", "Sara", "Toni", "Valbona",
    "Yll", "Zana", "Aferdita", "Burim", "Ergys", "Florin", "Leart", "Vjosa", "Dardana", "Arta"
  ];
  
  return names.map((name, index) => {
    const lastName = `Contact${Math.floor(index / 5)}`;
    const initials = name[0] + (lastName ? lastName[0] : '');
    const prefix = index % 2 === 0 ? '068' : '38345'; 
    const phoneNumber = `${prefix}${100000 + index}`; 
    const email = `${name.toLowerCase()}.${lastName.toLowerCase()}@shembull.com`;

    return {
      id: index.toString(),
      fullName: `${name} ${lastName}`,
      phoneNumber: phoneNumber,
      email: email,
      initials: initials,
      color: `#${Math.floor(Math.random()*16777215).toString(16).padStart(6, '0')}`,
    };
  });
};

const initialContacts = generateInitialContactData();

// Funksion për grupimin dhe renditjen (përdoret në useMemo)
const groupAndSortContacts = (contacts) => {
  // 1. Renditja alfabetike sipas emrit të plotë
  const sortedContacts = contacts.sort((a, b) => a.fullName.localeCompare(b.fullName));

  // 2. Krijimi i seksioneve
  const grouped = sortedContacts.reduce((acc, contact) => {
    const firstLetter = contact.fullName[0].toUpperCase();
    if (!acc[firstLetter]) {
      acc[firstLetter] = [];
    }
    acc[firstLetter].push(contact);
    return acc;
  }, {});

  // 3. Konvertimi në formatin e SectionList (me tituj të renditur)
  return Object.keys(grouped)
    .sort()
    .map(key => ({
      title: key,
      data: grouped[key],
    }));
};


// --- Komponenti i Artikullit të Kontaktit ---

const ContactItem = React.memo(({ contact }) => {
  const theme = useTheme();
  const { fullName, phoneNumber, email, initials, color } = contact;

  const handleCall = useCallback(() => {
    Linking.openURL(`tel:${phoneNumber}`);
  }, [phoneNumber]);

  const handleEmail = useCallback(() => {
    if (email) {
      Linking.openURL(`mailto:${email}`);
    }
  }, [email]);

  const ContactAvatar = () => (
    <Avatar.Text 
      size={40}
      label={initials} 
      style={{ backgroundColor: color }} 
      color="#FFFFFF"
    />
  );

  return (
    <List.Item
      title={fullName}
      description={phoneNumber}
      left={ContactAvatar}
      right={() => (
        <View style={styles.actionsContainer}>
          {/* Butoni i Thirrjes */}
          <TouchableOpacity 
            onPress={handleCall} 
            activeOpacity={0.7}
            style={styles.actionButton}
          >
            <List.Icon icon="phone" color={theme.colors.primary} />
          </TouchableOpacity>
          {/* Butoni i Email-it (shfaqet vetëm nëse ka email) */}
          {email && (
            <TouchableOpacity 
              onPress={handleEmail} 
              activeOpacity={0.7}
              style={styles.actionButton}
            >
              <List.Icon icon="email" color={theme.colors.primary} />
            </TouchableOpacity>
          )}
        </View>
      )}
      style={{ 
        backgroundColor: theme.colors.surface, 
        borderBottomColor: theme.colors.placeholder + '30', 
        borderBottomWidth: StyleSheet.hairlineWidth,
        paddingLeft: 20,
      }}
      titleStyle={{ color: theme.colors.onSurface, fontWeight: '500' }}
      descriptionStyle={{ color: theme.colors.placeholder }}
    />
  );
});

// --- Komponenti i Modalit për Shtimin e Kontaktit ---

const AddContactModal = ({ isVisible, onClose, onAdd }) => {
  const theme = useTheme();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  // Pastron fushat kur mbyllet modal
  const handleDismiss = useCallback(() => {
    setName('');
    setPhone('');
    setEmail('');
    onClose();
  }, [onClose]);

  const handleSave = () => {
    if (name.trim() && phone.trim()) {
      onAdd({ name: name.trim(), phone: phone.trim(), email: email.trim() });
      handleDismiss();
    }
  };

  const isSaveDisabled = name.trim().length === 0 || phone.trim().length === 0;

  // Stilet e Temës për TextInput brenda Modalit
  const inputTheme = { 
    colors: { 
      primary: theme.colors.primary, 
      onSurface: theme.colors.onSurface,
      placeholder: theme.colors.placeholder,
    } 
  };

  return (
    <Portal>
      <Modal 
        visible={isVisible} 
        onDismiss={handleDismiss} 
        contentContainerStyle={[
          styles.modalContainer, 
          { backgroundColor: theme.colors.background, borderColor: theme.colors.placeholder + '50' }
        ]}
      >
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <Text style={[styles.modalTitle, { color: theme.colors.onSurface }]}>Shto Kontakt të Ri</Text>
          
          <TextInput
            label="Emri dhe Mbiemri"
            value={name}
            onChangeText={setName}
            mode="outlined"
            style={[styles.modalInput, { backgroundColor: theme.colors.surface }]}
            theme={inputTheme}
            outlineColor={theme.colors.placeholder + '30'}
            activeOutlineColor={theme.colors.primary}
          />
          <TextInput
            label="Numri i Telefonit"
            value={phone}
            onChangeText={setPhone}
            mode="outlined"
            keyboardType="phone-pad"
            style={[styles.modalInput, { backgroundColor: theme.colors.surface }]}
            theme={inputTheme}
            outlineColor={theme.colors.placeholder + '30'}
            activeOutlineColor={theme.colors.primary}
          />
          <TextInput
            label="Email (Opsional)"
            value={email}
            onChangeText={setEmail}
            mode="outlined"
            keyboardType="email-address"
            autoCapitalize="none"
            style={[styles.modalInput, { backgroundColor: theme.colors.surface }]}
            theme={inputTheme}
            outlineColor={theme.colors.placeholder + '30'}
            activeOutlineColor={theme.colors.primary}
          />
          
          <View style={styles.modalButtons}>
            <Button onPress={handleDismiss} mode="outlined" style={styles.modalButton} textColor={theme.colors.primary}>
              Anulo
            </Button>
            <Button 
              onPress={handleSave} 
              mode="contained" 
              disabled={isSaveDisabled} 
              style={[styles.modalButton, { marginLeft: 10 }]}
            >
              Ruaj
            </Button>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Portal>
  );
};

// --- Komponenti për Header (Titulli i madh, Shto, Theme Toggle) ---

const CustomHeader = React.memo(({ onAddPress }) => {
  const theme = useTheme();
  const { toggleTheme, isDarkTheme } = React.useContext(ThemeContext);

  return (
    <View style={[styles.headerContainer, { backgroundColor: theme.colors.background }]}>
      <View style={styles.titleAndToggle}>
        {/* Titulli i Madh (Large Title Style) */}
        <Text style={[styles.largeTitle, { color: theme.colors.onSurface }]}>
          Kontaktet
        </Text>
        
        <View style={styles.headerActions}>
          {/* BUTONI SHTO KONTAKT (PËRDITËSIM) */}
          <TouchableOpacity onPress={onAddPress} style={styles.themeToggle}>
            <Appbar.Action 
              icon="plus-circle-outline" 
              color={theme.colors.primary} 
              size={28}
            />
          </TouchableOpacity>

          {/* Butoni i Ndërrimit të Temës */}
          <TouchableOpacity onPress={toggleTheme} style={styles.themeToggle}>
            <Appbar.Action 
              icon={isDarkTheme ? "weather-sunny" : "weather-night"} 
              color={theme.colors.primary} 
              size={28}
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
});

// --- Komponenti Kryesor (App) ---

const ContactListApp = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isDarkTheme, setIsDarkTheme] = useState(true); 
  const [isAddModalVisible, setIsAddModalVisible] = useState(false); // Gjendja e modalit
  
  // Të dhënat e kontakteve ruhen në gjendje
  const [allContacts, setAllContacts] = useState(initialContacts);
  
  const currentTheme = isDarkTheme ? CustomDarkTheme : CustomLightTheme;

  const toggleTheme = useCallback(() => {
    setIsDarkTheme(prev => !prev);
  }, []);

  const addNewContact = useCallback(({ name, phone, email }) => {
    const newContact = {
      id: Date.now().toString(), // ID unike
      fullName: name,
      phoneNumber: phone,
      email: email,
      initials: name[0] + (name.split(' ').length > 1 ? name.split(' ')[1][0] : ''),
      // Ngjyrë e rastësishme
      color: `#${Math.floor(Math.random()*16777215).toString(16).padStart(6, '0')}`,
    };
    
    // Shton kontaktin e ri dhe përditëson listën
    setAllContacts(prevContacts => [...prevContacts, newContact]);
  }, []);

  // Filtrim dhe Seksionim i përditësuar (varet nga allContacts dhe searchQuery)
  const filteredSections = useMemo(() => {
    // Fillon me të gjitha kontaktet aktuale
    let contactsToGroup = allContacts;

    if (searchQuery) {
      const lowerCaseQuery = searchQuery.toLowerCase();
      // Filtrimi i drejtpërdrejtë
      contactsToGroup = allContacts.filter(contact => 
        contact.fullName.toLowerCase().includes(lowerCaseQuery) ||
        contact.phoneNumber.includes(searchQuery) ||
        contact.email.toLowerCase().includes(lowerCaseQuery)
      );
    }
    
    // Grupimi dhe renditja e kontakteve të filtruara (ose të gjithë listës)
    return groupAndSortContacts(contactsToGroup);

  }, [searchQuery, allContacts]); // Varet nga të dyja gjendjet

  const renderItem = useCallback(({ item }) => <ContactItem contact={item} />, []);
  
  const renderSectionHeader = useCallback(({ section: { title } }) => (
    <View style={[styles.sectionHeader, { backgroundColor: currentTheme.colors.background }]}>
      <Text style={[styles.sectionHeaderText, { color: currentTheme.colors.onSurface }]}>
        {title}
      </Text>
    </View>
  ), [currentTheme]);


  return (
    <ThemeContext.Provider value={{ toggleTheme, isDarkTheme }}>
      <PaperProvider theme={currentTheme}> 
        <SafeAreaView style={[styles.container, { backgroundColor: currentTheme.colors.background }]}>

          {/* Header me Titull të Madh dhe Theme Toggle */}
          <CustomHeader onAddPress={() => setIsAddModalVisible(true)} />
          
          {/* Fusha e Kërkimit */}
          <TextInput
            label="Kërko Kontakt..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            mode="outlined" 
            dense={true} 
            left={<TextInput.Icon icon="magnify" color={currentTheme.colors.placeholder} />}
            style={[styles.searchBar, { backgroundColor: currentTheme.colors.surface }]}
            theme={{ 
              colors: { 
                primary: currentTheme.colors.primary, 
                onSurface: currentTheme.colors.onSurface 
              } 
            }}
            placeholderTextColor={currentTheme.colors.placeholder}
            outlineColor={currentTheme.colors.placeholder + '30'} 
            activeOutlineColor={currentTheme.colors.primary} 
            selectionColor={currentTheme.colors.primary} 
            clearButtonMode="always"
          />
          
          {/* Lista e kontakteve (SectionList) */}
          {filteredSections.length === 0 || (filteredSections.length === 1 && filteredSections[0].data.length === 0) ? (
            <View style={styles.emptyContainer}>
              <Text style={{ color: currentTheme.colors.text, fontSize: 18, fontWeight: 'bold' }}>Nuk u gjetën kontakte.</Text>
              <Text style={{ color: currentTheme.colors.placeholder, marginTop: 5 }}>Provoni një fjalë kyçe tjetër.</Text>
            </View>
          ) : (
            <SectionList
              sections={filteredSections}
              renderItem={renderItem}
              renderSectionHeader={renderSectionHeader}
              keyExtractor={(item) => item.id}
              initialNumToRender={10}
              windowSize={21}
              contentContainerStyle={styles.listContent}
              indicatorStyle={isDarkTheme ? 'white' : 'black'} 
              stickySectionHeadersEnabled={true} 
            />
          )}

          {/* Modali i Shtimit të Kontaktit */}
          <AddContactModal 
            isVisible={isAddModalVisible}
            onClose={() => setIsAddModalVisible(false)}
            onAdd={addNewContact}
          />

        </SafeAreaView>
      </PaperProvider>
    </ThemeContext.Provider>
  );
};

// --- Stilet e aplikacionit ---

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    paddingTop: Platform.OS === 'android' ? 10 : 0, 
    paddingHorizontal: 20,
    paddingBottom: 5,
  },
  titleAndToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  largeTitle: {
    fontSize: 34,
    fontWeight: 'bold',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  themeToggle: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: -10,
    marginLeft: 5, // Shto pak hapësirë midis butonave
  },
  searchBar: {
    marginHorizontal: 15,
    marginBottom: 10,
    marginTop: 5,
    height: 40,
  },
  listContent: {
    paddingBottom: 20,
  },
  sectionHeader: {
    paddingVertical: 4,
    paddingHorizontal: 15,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(142, 142, 147, 0.3)', 
  },
  sectionHeaderText: {
    fontSize: 15,
    fontWeight: '600',
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 15, 
  },
  actionButton: {
    paddingHorizontal: 5, 
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  // Stilet e Modalit të Ri
  modalContainer: {
    margin: 20,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalInput: {
    marginBottom: 15,
    // Eliminon lartësinë shtesë për të qenë më kompakt si në iOS
    height: 45, 
    minHeight: 45,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  modalButton: {
    borderRadius: 8,
  }
});

export default ContactListApp;