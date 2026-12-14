import { accountRequest } from '../../../shared/api/accountRequest.js'
import { getAuthSession } from '../../authentication/index.js'

export async function checkReadingAnswers(passage, answers) {
  return accountRequest('/reading/passages/' + encodeURIComponent(passage.code) + '/submission',
    await getAuthSession(), 'POST', {
      revision: passage.revision,
      contentVersion: passage.contentVersion,
      answers,
    })
}
