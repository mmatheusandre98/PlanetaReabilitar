
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EAF6F3',
  },

  content: {
    flex: 1,
  },

  logoImage: {
    width: 55,
    height: 55,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 12,
    gap: 12,
    alignSelf: 'center',
  },

  headerText: {
    flexDirection: 'column',
    justifyContent: 'center',
  },

  logo: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#397F78',
    letterSpacing: 2,
  },

  logoSub: {
    fontSize: 10,
    color: '#718C87',
    letterSpacing: 3,
    marginTop: 3,
  },

  hero: {
    backgroundColor: '#397F78',
    marginHorizontal: 16,
    borderRadius: 20,
    padding: 25,
    marginTop: 10,
    marginBottom: 30,
  },

  tag: {
    color: '#D1EAE3',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 18,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
    lineHeight: 38,
    marginBottom: 15,
  },

  description: {
    color: '#EAF6F3',
    fontSize: 15,
    lineHeight: 23,
  },

  section: {
    paddingHorizontal: 20,
  },

  page: {
    paddingHorizontal: 20,
    paddingTop: 30,
    flex: 1,
  },

  pageTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#315B57',
    marginBottom: 10,
  },

  pageDescription: {
    color: '#718C87',
    fontSize: 15,
    lineHeight: 25,
    marginTop: 10,
  },

  sectionTitle: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#315B57',
  },

  sectionDescription: {
    color: '#718C87',
    fontSize: 14,
    marginTop: 6,
    marginBottom: 18,
    lineHeight: 21,
  },

  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 18,
    marginBottom: 11,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  },

  serviceNumber: {
    color: '#75B9A9',
    fontWeight: 'bold',
    fontSize: 14,
    marginRight: 15,
  },

  serviceName: {
    color: '#315B57',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },

  moreButton: {
    paddingVertical: 15,
    alignItems: 'center',
  },

  moreButtonText: {
    color: '#397F78',
    fontWeight: 'bold',
    fontSize: 14,
  },

  inputLabel: {
    color: '#315B57',
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 15,
  },

  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 15,
    fontSize: 14,
    borderWidth: 1,
    borderColor: '#D5E8E2',
  },

  loginButton: {
    backgroundColor: '#397F78',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 25,
  },

  loginButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 15,
  },

  loginNote: {
    color: '#718C87',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 15,
    textAlign: 'center',
  },

  footer: {
    padding: 30,
    alignItems: 'center',
  },

  footerText: {
    color: '#718C87',
    fontSize: 11,
    letterSpacing: 2,
  },

  bottomBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#DCEBE6',
    paddingTop: 12,
    paddingBottom: 8,
    elevation: 8,
    width: '100%',
  },

  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },

  tabLabel: {
    fontSize: 11,
    color: '#91A9A3',
  },

  activeTabLabel: {
    color: '#397F78',
    fontWeight: 'bold',
  },

  newsSection: {
    marginTop: 12,
    marginBottom: 25,
    paddingHorizontal: 20,
  },

  newsList: {
    paddingTop: 8,
    paddingBottom: 10,
  },

  newsCard: {
    width: 275,
    height: 400,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginRight: 14,
    overflow: 'hidden',
    elevation: 3,
  },

  newsImagePlaceholder: {
    height: 135,
    backgroundColor: '#DCEFE9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  newsImage: {
    width: '100%',
    height: 135,
  },

  newsContent: {
    flex: 1,
    padding: 16,
  },

  newsCategory: {
    color: '#397F78',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.2,
    marginBottom: 8,
  },

  newsDate: {
    color: '#718C87',
    fontSize: 11,
    marginBottom: 8,
  },

  newsTitle: {
    color: '#315B57',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  newsDescription: {
    color: '#718C87',
    fontSize: 13,
    lineHeight: 20,
  },

  newsDetails: {
    flex: 1,
    backgroundColor: '#EAF6F3',
  },

  newsBackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 8,
  },

  newsBackText: {
    color: '#397F78',
    fontSize: 15,
    fontWeight: '600',
  },

  newsDetailsImage: {
    width: '100%',
    height: 230,
  },

  newsDetailsContent: {
    padding: 22,
  },

  newsDetailsTitle: {
    color: '#315B57',
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 14,
    lineHeight: 32,
  },

  newsDetailsDescription: {
    color: '#718C87',
    fontSize: 16,
    lineHeight: 25,
  },

  popupSucesso: {
    position: 'absolute',
    top: 15,
    left: 20,
    right: 20,
    backgroundColor: '#397F78',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    elevation: 20,
    zIndex: 999,
  },

  popupTexto: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
    lineHeight: 19,
  },

  profileCard: {
    backgroundColor: '#397F78',
    borderRadius: 20,
    padding: 22,
    marginTop: 12,
    marginBottom: 20,
    elevation: 4,
  },

  profileCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 28,
  },

  profileBrand: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
    letterSpacing: 2,
  },

  profileBrandSub: {
    color: '#D1EAE3',
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 3,
  },

  profileIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    marginBottom: 22,
  },

  profileAvatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#EAF6F3',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  profileIdentityText: {
    flex: 1,
  },

  profileRole: {
    color: '#D1EAE3',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 6,
  },

  profileName: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: 'bold',
  },

  profileDivider: {
    height: 1,
    backgroundColor: '#75B9A9',
    marginBottom: 18,
  },

  profileInfo: {
    gap: 5,
  },

  profileInfoLabel: {
    color: '#D1EAE3',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 1.3,
    marginTop: 10,
  },

  profileInfoValue: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },

  profileCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#75B9A9',
    marginTop: 22,
    paddingTop: 15,
  },

  profileFooterText: {
    color: '#D1EAE3',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  profileLogoutButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D5E8E2',
    borderRadius: 12,
    padding: 15,
  },

  profileLogoutText: {
    color: '#397F78',
    fontSize: 14,
    fontWeight: 'bold',
  },

  // =====================================================
  // ESTILOS EXCLUSIVOS DA TELA INICIAL
  // =====================================================

  homeGreeting: {
    backgroundColor: '#397F78',
    borderRadius: 20,
    padding: 22,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 25,
    elevation: 3,
  },

  homeGreetingLabel: {
    color: '#D1EAE3',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 9,
  },

  homeGreetingTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  homeGreetingDescription: {
    color: '#EAF6F3',
    fontSize: 14,
    lineHeight: 21,
  },

  homePublicHero: {
    backgroundColor: '#397F78',
    borderRadius: 20,
    padding: 23,
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 26,
    elevation: 3,
  },

  homePublicTag: {
    color: '#D1EAE3',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.5,
    marginBottom: 15,
  },

  homePublicTitle: {
    color: '#FFFFFF',
    fontSize: 27,
    lineHeight: 34,
    fontWeight: 'bold',
    marginBottom: 13,
  },

  homePublicDescription: {
    color: '#EAF6F3',
    fontSize: 14,
    lineHeight: 22,
  },

  homePrimaryButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  homePrimaryButtonText: {
    color: '#397F78',
    fontSize: 14,
    fontWeight: 'bold',
  },

  homeSecondaryButton: {
    borderWidth: 1,
    borderColor: '#C8E4DB',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  homeSecondaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  homeSection: {
    marginHorizontal: 16,
    marginBottom: 25,
  },

  homeSectionTitle: {
    color: '#315B57',
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 6,
  },

  homeSectionDescription: {
    color: '#718C87',
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 14,
  },

  homeAppointmentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 18,
    borderWidth: 1,
    borderColor: '#DFECE7',
    elevation: 2,
  },

  homeAppointmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 15,
  },

  homeAppointmentHeaderTitle: {
    color: '#315B57',
    fontSize: 16,
    fontWeight: 'bold',
  },

  homeAppointmentDateBox: {
    backgroundColor: '#EAF6F3',
    borderRadius: 12,
    padding: 15,
    marginBottom: 14,
  },

  homeAppointmentDate: {
    color: '#397F78',
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 5,
  },

  homeAppointmentTime: {
    color: '#244B47',
    fontSize: 24,
    fontWeight: 'bold',
  },

  homeAppointmentEndTime: {
    color: '#718C87',
    fontSize: 12,
    marginTop: 3,
  },

  homeAppointmentService: {
    color: '#315B57',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 11,
  },

  homeAppointmentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 9,
  },

  homeAppointmentInfoText: {
    color: '#718C87',
    fontSize: 13,
    flex: 1,
    lineHeight: 19,
  },

  homeAppointmentStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 5,
    marginBottom: 14,
  },

  homeAppointmentStatusText: {
    fontSize: 12,
    fontWeight: 'bold',
  },

  homeAppointmentLink: {
    borderTopWidth: 1,
    borderTopColor: '#E7EFEC',
    paddingTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },

  homeAppointmentLinkText: {
    color: '#397F78',
    fontSize: 13,
    fontWeight: 'bold',
  },

  homeEmptyIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#EAF6F3',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  homeEmptyTitle: {
    color: '#315B57',
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 6,
  },

  homeEmptyDescription: {
    color: '#718C87',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 16,
  },

  homeFilledButton: {
    backgroundColor: '#397F78',
    borderRadius: 11,
    paddingVertical: 13,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },

  homeFilledButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },

  homeShortcuts: {
    flexDirection: 'row',
    gap: 12,
  },

  homeShortcutCard: {
    flex: 1,
    minHeight: 135,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 15,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#DFECE7',
    elevation: 2,
  },

  homeShortcutIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: '#EAF6F3',
    alignItems: 'center',
    justifyContent: 'center',
  },

  homeShortcutTitle: {
    color: '#315B57',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 13,
  },

  homeShortcutDescription: {
    color: '#718C87',
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },

  homeLoadingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DFECE7',
  },

  homeLoadingText: {
    color: '#718C87',
    fontSize: 13,
    marginTop: 10,
  },

  homeEmptyNews: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DFECE7',
  },

  homeEmptyNewsText: {
    color: '#718C87',
    fontSize: 13,
    marginTop: 9,
    textAlign: 'center',
    lineHeight: 19,
  },
});

export default styles;
